<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\CampaignParticipant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class CampaignController extends Controller
{
    /**
     * List campaigns.
     * CITIZEN: only PUBLISHED / IN_PROGRESS / FINISHED.
     * Staff: all.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Campaign::with(['campaignType', 'createdBy.roles', 'procedureTypes', 'veterinarian', 'vaccineCatalogs'])
            ->withCount(['participants' => function ($q) {
                $q->whereNull('animal_id');
            }]);

        $user = auth('sanctum')->user();

        // CITIZEN and guests only see public campaigns
        if (!$user || $user->hasRole('CITIZEN')) {
            $query->whereIn('status', ['PUBLISHED', 'IN_PROGRESS', 'FINISHED']);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('veterinarian_id')) {
            $query->where('veterinarian_id', $request->veterinarian_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('location', 'like', "%{$search}%");
            });
        }

        if ($request->filled('date')) {
            $query->whereDate('scheduled_at', $request->date);
        }

        return response()->json($query->orderByDesc('scheduled_at')->paginate($request->get('per_page', 15)));
    }

    /**
     * Show a single campaign.
     */
    public function show(Campaign $campaign): JsonResponse
    {
        return response()->json(
            $campaign->load(['campaignType', 'createdBy', 'participants.user', 'procedureTypes', 'veterinarian', 'vaccineCatalogs'])
        );
    }

    /**
     * Create a new campaign.
     */
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Campaign::class);

        $data = $request->validate([
            'uuid'             => 'required|string|max:36|unique:campaigns,uuid',
            'title'            => 'required|string|max:150',
            'campaign_type_id' => 'required|exists:campaign_types,id',
            'description'      => 'nullable|string',
            'scheduled_at'     => 'required|date|after_or_equal:today',
            'end_time'         => 'nullable|date_format:H:i',
            'location'         => 'nullable|string|max:200',
            'google_maps_url'  => 'nullable|url|max:255',
            'capacity'         => 'nullable|integer|min:1',
            'target_audience'  => 'nullable|string',
            'requirements'     => 'nullable|string',
            'procedure_type_ids' => 'nullable|array',
            'procedure_type_ids.*' => 'exists:procedure_types,id',
            'vaccine_catalog_ids'=> 'nullable|array',
            'vaccine_catalog_ids.*'=> 'exists:vaccine_catalogs,id',
            'veterinarian_id'  => 'nullable|exists:users,id',
            'banner_url'       => 'nullable|string|max:500',
            'note_position'    => 'nullable|in:left,center,right',
            'services_position'=> 'nullable|in:left,center,right',
            'flyer_layout'     => 'nullable|array',
        ]);

        $data['created_by'] = Auth::id();
        $data['status']     = 'DRAFT';

        return DB::transaction(function () use ($data, $request) {
            $campaign = Campaign::create($data);

            if (!empty($data['procedure_type_ids'])) {
                $campaign->procedureTypes()->sync($data['procedure_type_ids']);
            }
            if (!empty($data['vaccine_catalog_ids'])) {
                $campaign->vaccineCatalogs()->sync($data['vaccine_catalog_ids']);
            }

            return response()->json($campaign->load(['campaignType', 'procedureTypes', 'veterinarian', 'vaccineCatalogs']), 201);
        });
    }

    /**
     * Update campaign data.
     */
    public function update(Request $request, Campaign $campaign): JsonResponse
    {
        Gate::authorize('update', $campaign);

        if (in_array($campaign->status, ['FINISHED', 'CANCELLED'])) {
            return response()->json(['message' => 'No se puede modificar una campaña finalizada o cancelada.'], 422);
        }

        $data = $request->validate([
            'uuid'             => 'sometimes|required|string|max:36|unique:campaigns,uuid,' . $campaign->id,
            'title'            => 'sometimes|required|string|max:150',
            'campaign_type_id' => 'sometimes|required|exists:campaign_types,id',
            'description'      => 'nullable|string',
            'scheduled_at'     => 'sometimes|required|date',
            'end_time'         => 'nullable|date_format:H:i',
            'location'         => 'nullable|string|max:200',
            'google_maps_url'  => 'nullable|url|max:255',
            'capacity'         => 'nullable|integer|min:1',
            'target_audience'  => 'nullable|string',
            'requirements'     => 'nullable|string',
            'procedure_type_id'=> 'nullable|exists:procedure_types,id',
            'vaccine_catalog_id'=> 'nullable|exists:vaccine_catalogs,id',
            'veterinarian_id'  => 'nullable|exists:users,id',
            'banner_url'       => 'nullable|string|max:500',
            'note_position'    => 'nullable|in:left,center,right',
            'services_position'=> 'nullable|in:left,center,right',
            'flyer_layout'     => 'nullable|array',
        ]);

        DB::transaction(function () use ($campaign, $data) {
            $campaign->update($data);
            
            if (isset($data['procedure_type_ids'])) {
                $campaign->procedureTypes()->sync($data['procedure_type_ids']);
            }
            if (isset($data['vaccine_catalog_ids'])) {
                $campaign->vaccineCatalogs()->sync($data['vaccine_catalog_ids']);
            }
        });

        return response()->json($campaign->fresh(['campaignType', 'procedureTypes', 'veterinarian', 'vaccineCatalogs']));
    }

    /**
     * Delete campaign (only if DRAFT or CANCELLED)
     */
    public function destroy(Campaign $campaign): JsonResponse
    {
        Gate::authorize('delete', $campaign);

        if (!in_array($campaign->status, ['DRAFT', 'CANCELLED'])) {
            return response()->json(['message' => 'Solo se pueden eliminar campañas en estado Borrador o Cancelada.'], 422);
        }

        $campaign->delete();

        return response()->json(['message' => 'Campaña eliminada correctamente']);
    }

    /**
     * Change campaign status (publish, start, finish, cancel).
     */
    public function updateStatus(Request $request, Campaign $campaign): JsonResponse
    {
        Gate::authorize('updateStatus', $campaign);

        $data = $request->validate([
            'status' => 'required|in:DRAFT,PUBLISHED,IN_PROGRESS,FINISHED,CANCELLED',
        ]);

        $oldStatus = $campaign->status;
        $newStatus = $data['status'];

        if ($oldStatus === $newStatus) {
            return response()->json($campaign);
        }

        // Validaciones de máquina de estados robusta
        if (in_array($oldStatus, ['CANCELLED', 'FINISHED'])) {
            return response()->json(['message' => "No se puede cambiar el estado de una campaña que ya está {$oldStatus}."], 422);
        }

        if ($oldStatus === 'DRAFT' && !in_array($newStatus, ['PUBLISHED', 'CANCELLED'])) {
            return response()->json(['message' => 'Un borrador solo puede ser publicado o cancelado.'], 422);
        }

        if ($oldStatus === 'PUBLISHED' && !in_array($newStatus, ['IN_PROGRESS', 'CANCELLED'])) {
            return response()->json(['message' => 'Una campaña publicada solo puede iniciar (En Progreso) o cancelarse.'], 422);
        }

        if ($oldStatus === 'IN_PROGRESS' && !in_array($newStatus, ['FINISHED', 'CANCELLED'])) {
            return response()->json(['message' => 'Una campaña en progreso solo puede finalizar o cancelarse.'], 422);
        }

        DB::transaction(function () use ($campaign, $newStatus) {
            $campaign->update(['status' => $newStatus]);
        });

        // Send notification if newly published
        if ($oldStatus !== 'PUBLISHED' && $data['status'] === 'PUBLISHED') {
            \App\Services\NotificationService::broadcastToActiveUsers(
                'Nueva Campaña: ' . mb_substr($campaign->title, 0, 40),
                'Se ha publicado una nueva campaña. ¡Revisa los detalles y participa!',
                $campaign,
            );
        }

        return response()->json($campaign);
    }

    public function participants(Campaign $campaign): JsonResponse
    {
        Gate::authorize('view', $campaign);
        return response()->json(
            $campaign->participants()->with([
                'user' => function ($q) {
                    $q->withCount('animals');
                },
                'animal'
            ])->get()
        );
    }

    /**
     * Register a participant for a campaign.
     */
    public function registerParticipant(Request $request, Campaign $campaign): JsonResponse
    {
        Gate::authorize('registerParticipant', $campaign);

        $data = $request->validate([
            'user_id'   => 'required|exists:users,id',
            'animal_id' => 'nullable|exists:animals,id',
        ]);

        if ($campaign->campaignType->requires_animal && empty($data['animal_id'])) {
            // Check if the user actually has any animals
            $userHasAnimals = \App\Models\Animal::where('user_id', $data['user_id'])->exists();
            if (!$userHasAnimals) {
                return response()->json(['message' => 'Para inscribirte en esta campaña, primero debes registrar al menos un animal a tu nombre.'], 422);
            }
        }

        // Check capacity against pre-registrations (animal_id is null)
        if ($campaign->capacity && $campaign->participants()->whereNull('animal_id')->count() >= $campaign->capacity) {
            return response()->json(['message' => 'La campaña ha alcanzado su capacidad máxima de pre-inscripciones.'], 422);
        }

        $participant = CampaignParticipant::firstOrCreate([
            'campaign_id' => $campaign->id,
            'user_id'     => $data['user_id'],
            'animal_id'   => $data['animal_id'] ?? null,
        ]);

        return response()->json($participant->load('user', 'animal'), 201);
    }

    /**
     * Mark attendance for a participant.
     */
    public function markAttendance(Request $request, Campaign $campaign): JsonResponse
    {
        Gate::authorize('markAttendance', $campaign);

        $data = $request->validate([
            'participant_id' => 'required|exists:campaign_participants,id',
            'attended'       => 'required|boolean',
        ]);

        $participant = CampaignParticipant::where('campaign_id', $campaign->id)
            ->findOrFail($data['participant_id']);

        $participant->update(['attended' => $data['attended']]);

        return response()->json($participant);
    }

    /**
     * Apply vaccine to an animal during the campaign.
     */
    public function applyVaccine(Request $request, Campaign $campaign): JsonResponse
    {
        Gate::authorize('applyVaccine', $campaign); // Vet or Coordinator can apply

        if ($campaign->status !== 'IN_PROGRESS') {
            return response()->json(['message' => 'La campaña debe estar EN PROGRESO para aplicar vacunas.'], 422);
        }

        $data = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'procedure_ids' => 'nullable|array',
            'procedure_ids.*' => 'exists:procedure_types,id',
            'vaccine_ids' => 'nullable|array',
            'vaccine_ids.*' => 'exists:vaccine_catalogs,id',
        ]);

        return DB::transaction(function () use ($request, $campaign, $data) {
            $animal = \App\Models\Animal::findOrFail($data['animal_id']);
            
            $procedures = $request->has('procedure_ids') 
                ? $campaign->procedureTypes->whereIn('id', $request->input('procedure_ids', []))
                : $campaign->procedureTypes;
                
            $vaccines = $request->has('vaccine_ids') 
                ? $campaign->vaccineCatalogs->whereIn('id', $request->input('vaccine_ids', []))
                : $campaign->vaccineCatalogs;
            $msg = [];

            if ($procedures->isNotEmpty()) {
                foreach ($procedures as $procedure) {
                    \App\Models\HealthProcedure::create([
                        'animal_id'         => $animal->id,
                        'procedure_type_id' => $procedure->id,
                        'campaign_id'       => $campaign->id,
                        'performed_at'      => now(),
                        'description'       => "Procedimiento aplicado en campaña: {$campaign->title}.",
                        'registered_by'     => Auth::id(),
                    ]);

                    \App\Models\AnimalHistory::create([
                        'animal_id'   => $animal->id,
                        'user_id'     => Auth::id(),
                        'change_type' => 'MEDICAL_PROCEDURE',
                        'description' => "Procedimiento ({$procedure->name}) aplicado en campaña: {$campaign->title}.",
                    ]);
                }
                $msg[] = 'Procedimientos médicos registrados.';
            }

            if ($vaccines->isNotEmpty()) {
                foreach ($vaccines as $vaccine) {
                    \App\Models\Vaccination::create([
                        'animal_id'     => $animal->id,
                        'vaccine_id'    => $vaccine->id,
                        'vaccine_name'  => $vaccine->name,
                        'applied_at'    => now(),
                        'campaign_id'   => $campaign->id,
                        'registered_by' => Auth::id(),
                    ]);

                    \App\Models\AnimalHistory::create([
                        'animal_id'   => $animal->id,
                        'user_id'     => Auth::id(),
                        'change_type' => 'VACCINE',
                        'description' => "Vacuna ({$vaccine->name}) aplicada en campaña: {$campaign->title}.",
                    ]);
                }
                $msg[] = 'Vacunas registradas.';
            }

            if ($procedures->isEmpty() && $vaccines->isEmpty()) {
                // Comportamiento por defecto (Asistencia a campaña genérica sin procedimiento ni vacuna)
                \App\Models\AnimalHistory::create([
                    'animal_id'   => $animal->id,
                    'user_id'     => Auth::id(),
                    'change_type' => 'DATA',
                    'description' => "Asistió a la campaña: {$campaign->title}.",
                ]);

                $msg[] = 'Asistencia a campaña registrada con éxito.';
            }
            
            // Register as participant/attended
            $participant = CampaignParticipant::firstOrCreate([
                'campaign_id' => $campaign->id,
                'animal_id' => $animal->id,
            ], [
                'user_id' => $animal->user_id ?? Auth::id(),
                'attended' => true
            ]);
            
            $participant->update(['attended' => true]);

            return response()->json(['message' => implode(' ', $msg)]);
        });
    }
}
