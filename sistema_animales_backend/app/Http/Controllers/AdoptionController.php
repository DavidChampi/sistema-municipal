<?php

namespace App\Http\Controllers;

use App\Models\Adoption;
use App\Models\Animal;
use App\Models\AnimalHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Gate;

class AdoptionController extends Controller
{
    public function index(Request $request)
    {
        $adoptions = Adoption::with(['animal.species', 'animal.breed', 'animal.coverPhoto', 'adopter', 'reviewer'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->species_id, fn($q) => $q->whereHas('animal', fn($q2) => $q2->where('species_id', $request->species_id)))
            ->when($request->breed_id, fn($q) => $q->whereHas('animal', fn($q2) => $q2->where('breed_id', $request->breed_id)))
            ->orderByDesc('created_at')
            ->paginate($request->get('per_page', 15));

        return response()->json($adoptions);
    }

    /**
     * Publicar un animal para adopción.
     * El animal debe existir y estar en estado ACTIVE o FOR_ADOPTION.
     */
    public function store(Request $request)
    {
        Gate::authorize('create', Adoption::class);
        $data = $request->validate([
            'animal_id'    => [
                'required',
                'exists:animals,id',
                Rule::unique('adoptions', 'animal_id')->where(function ($query) {
                    return $query->whereIn('status', ['AVAILABLE', 'IN_PROCESS']);
                })
            ],
            'reason'       => 'nullable|string',
            'description'  => 'nullable|string',
            'requirements' => 'nullable|string',
            'contact'      => 'nullable|string|max:150',
            'photo_url'    => 'nullable|string|max:500',
        ]);

        DB::transaction(function () use ($data, $request) {

            $animal = Animal::findOrFail($data['animal_id']);
            
            if (!$request->user()->hasRole('ADMIN') && !$request->user()->hasRole('COORDINATOR')) {
                if ($animal->user_id !== $request->user()->id) {
                    abort(403, 'No tienes permiso para dar en adopción este animal.');
                }
            }
            
            if (!empty($data['photo_url'])) {
                $photoExists = $animal->photos()->where('path', $data['photo_url'])->exists();
                if (!$photoExists) {
                    $animal->photos()->create(['path' => $data['photo_url'], 'is_cover' => true]);
                }
            }

            $adoptionModel = Adoption::create([
                'animal_id' => $data['animal_id'],
                'reason' => $data['reason'] ?? null,
                'description' => $data['description'] ?? null,
                'requirements' => $data['requirements'] ?? null,
                'contact' => $data['contact'] ?? null,
                'status' => 'AVAILABLE'
            ]);

            $animal->update(['status' => 'FOR_ADOPTION']);

            AnimalHistory::create([
                'animal_id'   => $animal->id,
                'user_id'     => Auth::id(),
                'change_type' => 'ADOPTION',
                'description' => 'Animal puesto en adopción.',
            ]);

            $postType = DB::table('post_types')->where('name', 'Adopción')->first() ?? DB::table('post_types')->first();
            if ($postType) {
                $contentLines = [];
                if (!empty($data['reason'])) $contentLines[] = "Motivo de Adopción: " . $data['reason'];
                if (!empty($data['description'])) $contentLines[] = "Descripción del Animal: " . $data['description'];
                if (!empty($data['requirements'])) $contentLines[] = "Requisitos o Condiciones: " . $data['requirements'];
                
                $contentLines[] = "";
                $contentLines[] = "**DETALLES DE LA MASCOTA:**";
                if ($animal->species) $contentLines[] = "Especie: " . $animal->species->name;
                if ($animal->breed) $contentLines[] = "Raza: " . $animal->breed->name;
                if ($animal->gender) {
                    $genderStr = $animal->gender === 'M' ? 'Macho' : ($animal->gender === 'F' ? 'Hembra' : 'Otro');
                    $contentLines[] = "Sexo: " . $genderStr;
                }
                if ($animal->color) $contentLines[] = "Color: " . $animal->color;
                if ($animal->size) {
                    $sizeMap = ['SMALL' => 'Pequeño', 'MEDIUM' => 'Mediano', 'LARGE' => 'Grande', 'GIANT' => 'Gigante'];
                    $contentLines[] = "Tamaño: " . ($sizeMap[$animal->size] ?? $animal->size);
                }
                if (!empty($animal->distinctive_features)) {
                    $contentLines[] = "Señas particulares: " . $animal->distinctive_features;
                }
                
                if (!empty($data['contact'])) {
                    $contentLines[] = "";
                    $contentLines[] = "Datos de Contacto: " . $data['contact'];
                }

                $post = \App\Models\Post::create([
                    'author_id' => Auth::id(),
                    'post_type_id' => $postType->id,
                    'title' => 'En Adopción: ' . $animal->name,
                    'content' => implode("\n", $contentLines),
                    'status' => 'PUBLISHED',
                    'allow_comments' => true,
                ]);

                $adoptionModel->update(['post_id' => $post->id]);

                $photoPath = !empty($data['photo_url']) ? $data['photo_url'] : ($animal->photos->count() > 0 ? $animal->photos->first()->path : null);
                if ($photoPath) {
                    \App\Models\PostPhoto::create([
                        'post_id' => $post->id,
                        'path' => $photoPath,
                    ]);
                }
            }
        });

        $adoption = Adoption::with(['animal.species', 'animal.breed'])
            ->where('animal_id', $data['animal_id'])
            ->first();

        return response()->json($adoption, 201);
    }

    public function show(Adoption $adoption)
    {
        return response()->json(
            $adoption->load(['animal.species', 'animal.breed', 'animal.photos', 'adopter', 'reviewer'])
        );
    }

    public function update(Request $request, Adoption $adoption)
    {
        Gate::authorize('update', $adoption);

        $data = $request->validate([
            'reason'       => 'nullable|string',
            'description'  => 'nullable|string',
            'requirements' => 'nullable|string',
            'contact'      => 'nullable|string|max:150',
        ]);

        $adoption->update($data);
        return response()->json($adoption->fresh());
    }

    /**
     * Cambiar estado de adopción (ADMIN/VETERINARIAN).
     */
    public function updateStatus(Request $request, Adoption $adoption)
    {
        Gate::authorize('updateStatus', $adoption);
        $request->validate([
            'status'      => ['required', Rule::in(['AVAILABLE','IN_PROCESS','ADOPTED','WITHDRAWN'])],
            'admin_notes' => 'nullable|string',
            'adopted_by'  => 'required_if:status,ADOPTED|nullable|exists:users,identity_document',
            'adopted_at'  => 'required_if:status,ADOPTED|nullable|date',
        ], [
            'adopted_by.exists' => 'El DNI del adoptante no se encuentra registrado en el sistema.'
        ]);

        // State machine validation
        $validTransitions = [
            'AVAILABLE' => ['IN_PROCESS', 'WITHDRAWN'],
            'IN_PROCESS' => ['ADOPTED', 'WITHDRAWN'],
            'ADOPTED' => [],
            'WITHDRAWN' => [],
        ];

        if (!in_array($request->status, $validTransitions[$adoption->status])) {
            return response()->json([
                'message' => "Transición de estado inválida. No se puede cambiar de {$adoption->status} a {$request->status}."
            ], 422);
        }

        DB::transaction(function () use ($request, $adoption) {
            $adopterId = null;
            if ($request->status === 'ADOPTED' && $request->adopted_by) {
                $adopter = \App\Models\User::where('identity_document', $request->adopted_by)->first();
                if ($adopter) {
                    $adopterId = $adopter->id;
                }
            }

            $adoption->update([
                'status'      => $request->status,
                'admin_notes' => $request->admin_notes,
                'reviewed_by' => Auth::id(),
                'reviewed_at' => now(),
                'adopted_by'  => $adopterId,
                'adopted_at'  => $request->adopted_at,
            ]);

            // Si se concreta la adopción, cambiar propietario del animal
            if ($request->status === 'ADOPTED' && $adopterId) {
                $animal = $adoption->animal;
                $previous_owner = $animal->user_id;

                $animal->update([
                    'user_id' => $adopterId,
                    'status'  => 'ACTIVE',
                ]);

                AnimalHistory::create([
                    'animal_id'     => $animal->id,
                    'user_id'       => Auth::id(),
                    'change_type'   => 'ADOPTION',
                    'description'   => "Adopción completada. Nuevo propietario ID: {$adopterId}.",
                    'previous_data' => ['previous_owner_id' => $previous_owner],
                ]);
            }

            // Si se retira, regresar el animal a ACTIVE
            if ($request->status === 'WITHDRAWN') {
                $adoption->animal->update(['status' => 'ACTIVE']);
            }

            if ($request->status === 'WITHDRAWN' || $request->status === 'ADOPTED') {
                if ($adoption->post) {
                    $adoption->post->update(['status' => 'DISABLED']);
                } else {
                    // Fallback for older adoptions that don't have a post_id
                    \App\Models\Post::where('author_id', $adoption->animal->user_id)
                        ->where('title', 'like', 'En Adopción: ' . $adoption->animal->name . '%')
                        ->where('status', 'PUBLISHED')
                        ->update(['status' => 'DISABLED']);
                }
            }
        });

        return response()->json($adoption->fresh(['animal', 'adopter', 'reviewer']));
    }
}