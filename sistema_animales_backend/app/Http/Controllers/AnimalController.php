<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\AnimalHistory;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Requests\UpdateAnimalRequest;
use App\Http\Resources\AnimalResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class AnimalController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('viewAny', Animal::class);
        $query = Animal::with(['species', 'breed', 'coverPhoto', 'owner']);

        $user = Auth::user();
        if ($user->hasRole('CITIZEN') && !$user->hasAnyRole(['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'])) {
            $query->where('user_id', $user->id);
        } else {
            $query->when($request->user_id, fn($q) => $q->where('user_id', $request->user_id));
        }

        $animals = $query->when($request->species_id, fn($q) => $q->where('species_id', $request->species_id))
            ->when($request->status,    fn($q) => $q->where('status',    $request->status))
            ->when($request->search,    fn($q) => $q->where(function($q2) use ($request) {
                                                         $q2->where('name', 'like', "{$request->search}%")
                                                            ->orWhere('municipal_code', 'like', "{$request->search}%")
                                                            ->orWhereHas('owner', fn($q3) => $q3->where('identity_document', 'like', "{$request->search}%"));
                                                     }))
            ->paginate($request->get('per_page', 15));

        return AnimalResource::collection($animals);
    }

    public function store(StoreAnimalRequest $request)
    {
        Gate::authorize('create', Animal::class);
        $data = $request->validated();

        $data['municipal_code'] = $this->generateMunicipalCode();
        $data['status'] = 'ACTIVE';

        $animal = Animal::create($data);

        AnimalHistory::create([
            'animal_id'   => $animal->id,
            'user_id'     => Auth::id(),
            'change_type' => 'DATA',
            'description' => 'Animal registrado en el sistema.',
        ]);

        return new AnimalResource($animal->load(['species', 'breed']));
    }

    public function show(Animal $animal)
    {
        Gate::authorize('view', $animal);
        return new AnimalResource(
            $animal->load(['species', 'breed', 'owner', 'coverPhoto', 'photos', 'vaccinations', 'healthProcedures', 'adoption'])
        );
    }

    public function update(UpdateAnimalRequest $request, Animal $animal)
    {
        Gate::authorize('update', $animal);
        $data = $request->validated();

        if (isset($data['species_id']) && $data['species_id'] != $animal->species_id) {
            \Illuminate\Support\Facades\Log::info('Species changed from ' . $animal->species_id . ' to ' . $data['species_id']);
            $coverPhoto = $animal->coverPhoto;
            if ($coverPhoto) {
                \Illuminate\Support\Facades\Log::info('Cover photo exists: ' . $coverPhoto->path);
                $newSpecies = \App\Models\Species::find($data['species_id']);
                if ($newSpecies) {
                    $sNameLower = strtolower($newSpecies->name);
                    $expected = null;
                    if (str_contains($sNameLower, 'canino') || str_contains($sNameLower, 'perro')) {
                        $expected = 'dog';
                    } elseif (str_contains($sNameLower, 'felino') || str_contains($sNameLower, 'gato')) {
                        $expected = 'cat';
                    }

                    \Illuminate\Support\Facades\Log::info('Expected species: ' . $expected);

                    if ($expected) {
                        $parsedUrl = parse_url($coverPhoto->path);
                        $relativePath = null;
                        if (isset($parsedUrl['query'])) {
                            parse_str($parsedUrl['query'], $queryParams);
                            if (isset($queryParams['path'])) {
                                $relativePath = $queryParams['path'];
                            }
                        }

                        if ($relativePath) {
                            $path = \Illuminate\Support\Facades\Storage::disk('local')->path($relativePath);
                            if (file_exists($path)) {
                                $analysis = \App\Services\VisionAIService::analyzeLocalFile($path);
                                if ($analysis && isset($analysis['success']) && $analysis['success']) {
                                $detections = $analysis['detections'];
                                if ($expected === 'dog' && !isset($detections['dog'])) {
                                    return response()->json(['message' => 'Validación de IA: La foto actual no contiene un perro. Sube una nueva foto para cambiar la especie.'], 422);
                                }
                                if ($expected === 'dog' && isset($detections['cat'])) {
                                    return response()->json(['message' => 'Validación de IA: La foto actual contiene un gato. Sube una nueva foto para cambiar la especie.'], 422);
                                }
                                if ($expected === 'cat' && !isset($detections['cat'])) {
                                    return response()->json(['message' => 'Validación de IA: La foto actual no contiene un gato. Sube una nueva foto para cambiar la especie.'], 422);
                                }
                                if ($expected === 'cat' && isset($detections['dog'])) {
                                    return response()->json(['message' => 'Validación de IA: La foto actual contiene un perro. Sube una nueva foto para cambiar la especie.'], 422);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    $previous = $animal->only(array_keys($data));
        $animal->update($data);

        AnimalHistory::create([
            'animal_id'     => $animal->id,
            'user_id'       => Auth::id(),
            'change_type'   => 'DATA',
            'description'   => 'Datos del animal actualizados.',
            'previous_data' => $previous,
        ]);

        return new AnimalResource($animal->fresh(['species', 'breed']));
    }

    public function updateStatus(Request $request, Animal $animal)
    {
        Gate::authorize('updateStatus', $animal);

        $previous = $animal->status;

        // Prevent citizens from changing the status of a deceased animal
        if ($previous === 'DECEASED' && $request->user()->hasRole('CITIZEN')) {
            abort(403, 'No se puede modificar el estado de un animal fallecido.');
        }
        $request->validate([
            'status'       => ['required', Rule::in(['ACTIVE','LOST','FOR_ADOPTION','DECEASED'])],
            'death_date'   => 'required_if:status,DECEASED|nullable|date',
            'death_reason' => 'nullable|string',
            'password'     => 'required_if:status,DECEASED',
        ]);

        if ($request->status === 'DECEASED') {
            if (!\Illuminate\Support\Facades\Hash::check($request->password, $request->user()->password)) {
                return response()->json(['message' => 'La contraseña ingresada es incorrecta.'], 403);
            }
        }

        $animal->update([
            'status'       => $request->status,
            'death_date'   => $request->status === 'DECEASED' ? $request->death_date : null,
            'death_reason' => $request->status === 'DECEASED' ? $request->death_reason : null,
        ]);

        if ($request->status === 'ACTIVE') {
            \App\Models\LostNotice::where('animal_id', $animal->id)
                ->where('status', 'ACTIVE')
                ->update(['status' => 'FOUND']);

            $activeAdoption = \App\Models\Adoption::where('animal_id', $animal->id)
                ->whereIn('status', ['AVAILABLE', 'IN_PROCESS'])
                ->first();
            
            if ($activeAdoption) {
                $activeAdoption->update(['status' => 'WITHDRAWN']);
                \App\Models\Post::where('author_id', $animal->user_id)
                    ->where('title', 'like', 'En Adopción: ' . $animal->name . '%')
                    ->where('status', 'PUBLISHED')
                    ->update(['status' => 'DISABLED']);
            }
        }

        AnimalHistory::create([
            'animal_id'     => $animal->id,
            'user_id'       => Auth::id(),
            'change_type'   => 'STATUS',
            'description'   => "Estado cambiado de {$previous} a {$request->status}.",
            'previous_data' => ['status' => $previous],
        ]);

        return new AnimalResource($animal->fresh());
    }

    public function destroy(Animal $animal)
    {
        Gate::authorize('delete', $animal);
        $animal->delete(); // SoftDelete
        return response()->json(['message' => 'Animal eliminado correctamente.']);
    }

    public function history(Animal $animal)
    {
        Gate::authorize('viewHistory', $animal);
        return response()->json(
            $animal->history()->with('registeredBy')->latest()->paginate(50)
        );
    }

    // ── Private helpers ────────────────────────────────────────────────────

    private function generateMunicipalCode(): string
    {
        return \App\Services\CodeGenerator::generate('animals', 'municipal_code', 'SJ');
    }
}