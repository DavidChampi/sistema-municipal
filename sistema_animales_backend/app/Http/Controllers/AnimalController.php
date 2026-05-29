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
        $query = Animal::with(['species', 'breed', 'coverPhoto']);

        $user = Auth::user();
        if ($user->hasRole('CITIZEN') && !$user->hasAnyRole(['ADMIN', 'COORDINATOR', 'VETERINARIAN', 'INSPECTOR'])) {
            $query->where('user_id', $user->id);
        } else {
            $query->when($request->user_id, fn($q) => $q->where('user_id', $request->user_id));
        }

        $animals = $query->when($request->species_id, fn($q) => $q->where('species_id', $request->species_id))
            ->when($request->status,    fn($q) => $q->where('status',    $request->status))
            ->when($request->search,    fn($q) => $q->where(function($q2) use ($request) {
                                                         $q2->where('name', 'like', "%{$request->search}%")
                                                            ->orWhere('municipal_code', 'like', "%{$request->search}%")
                                                            ->orWhereHas('owner', fn($q3) => $q3->where('identity_document', 'like', "%{$request->search}%"));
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
            $animal->load(['species', 'breed', 'owner', 'photos', 'vaccinations', 'healthProcedures', 'adoption'])
        );
    }

    public function update(UpdateAnimalRequest $request, Animal $animal)
    {
        Gate::authorize('update', $animal);
        $data = $request->validated();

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
        $request->validate([
            'status'       => ['required', Rule::in(['ACTIVE','LOST','FOR_ADOPTION','DECEASED'])],
            'death_date'   => 'required_if:status,DECEASED|nullable|date',
            'death_reason' => 'nullable|string',
        ]);

        $previous = $animal->status;

        $animal->update([
            'status'       => $request->status,
            'death_date'   => $request->death_date,
            'death_reason' => $request->death_reason,
        ]);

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