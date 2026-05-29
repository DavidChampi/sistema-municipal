<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Vaccination;
use App\Models\Campaign;
use App\Models\StrayAnimal;
use App\Models\Adoption;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;

class ReportController extends Controller
{
    /**
     * Dashboard general con KPIs del sistema.
     */
    public function dashboard(Request $request)
    {
        $start = $request->start_date ? \Carbon\Carbon::parse($request->start_date)->startOfDay() : null;
        $end = $request->end_date ? \Carbon\Carbon::parse($request->end_date)->endOfDay() : null;
        $species = $request->species_id;
        $gender = $request->gender;

        // P-12 FIX: Cache dashboard results for 2 minutes to avoid ~20 queries per request
        $cacheKey = 'reports:dashboard:' . md5(json_encode([$start, $end, $species, $gender]));

        $data = Cache::remember($cacheKey, 120, function () use ($start, $end, $species, $gender) {
            $qAnimal = function() use ($start, $end, $species, $gender) {
                return Animal::query()
                    ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                    ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                    ->when($species, fn($q) => $q->where('species_id', $species))
                    ->when($gender, fn($q) => $q->where('gender', $gender));
            };

            $qStray = function() use ($start, $end, $species, $gender) {
                return StrayAnimal::query()
                    ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                    ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                    ->when($species, fn($q) => $q->where('species_id', $species))
                    ->when($gender, fn($q) => $q->where('approx_gender', $gender));
            };

            $qAdoption = function() use ($start, $end, $species, $gender) {
                return Adoption::query()
                    ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                    ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                    ->when($species || $gender, function($q) use ($species, $gender) {
                        $q->whereHas('animal', function($aq) use ($species, $gender) {
                            $aq->when($species, fn($sq) => $sq->where('species_id', $species))
                               ->when($gender, fn($sq) => $sq->where('gender', $gender));
                        });
                    });
            };

            $qCampaign = function() use ($start, $end) {
                return Campaign::query()
                    ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                    ->when($end, fn($q) => $q->where('created_at', '<=', $end));
            };

            $qParticipant = function() use ($start, $end) {
                return \App\Models\CampaignParticipant::query()
                    ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                    ->when($end, fn($q) => $q->where('created_at', '<=', $end));
            };

            return [
                'animals' => [
                    'total'        => $qAnimal()->count(),
                    'active'       => $qAnimal()->where('status', 'ACTIVE')->count(),
                    'lost'         => $qAnimal()->where('status', 'LOST')->count(),
                    'for_adoption' => $qAnimal()->where('status', 'FOR_ADOPTION')->count(),
                    'deceased'     => $qAnimal()->where('status', 'DECEASED')->count(),
                ],
                'stray_animals' => [
                    'total'        => $qStray()->count(),
                    'observed'     => $qStray()->where('status', 'OBSERVED')->count(),
                    'rescued'      => $qStray()->where('status', 'RESCUED')->count(),
                    'in_treatment' => $qStray()->where('status', 'IN_TREATMENT')->count(),
                ],
                'adoptions' => [
                    'available'  => $qAdoption()->where('status', 'AVAILABLE')->count(),
                    'in_process' => $qAdoption()->where('status', 'IN_PROCESS')->count(),
                    'completed'  => $qAdoption()->where('status', 'ADOPTED')->count(),
                ],
                'campaigns' => [
                    'total'       => $qCampaign()->count(),
                    'upcoming'    => $qCampaign()->upcoming()->count(),
                    'finished'    => $qCampaign()->where('status', 'FINISHED')->count(),
                ],
                'vaccinations_pending' => Vaccination::whereNotNull('next_dose_at')->where('next_dose_at', '<=', today()->addDays(30))->count(),
                'users_total' => User::where('status', 'ACTIVE')->count(),
                'citizens_total' => User::where('status', 'ACTIVE')->whereHas('roles', function($q) {
                    $q->where('name', 'CITIZEN');
                })->count(),
                
                // KPIs Gerenciales
                'sanitary' => [
                    'intact' => $qAnimal()->where('reproductive_status', 'INTACT')->count(),
                    'sterilized' => $qAnimal()->whereIn('reproductive_status', ['SPAYED', 'NEUTERED'])->count(),
                ],
                'roi' => [
                    'registered' => $qParticipant()->count(),
                    'attended' => $qParticipant()->where('attended', true)->count(),
                ],
                'audits' => [
                    'deaths_this_month' => $qAnimal()->where('status', 'DECEASED')->whereMonth('death_date', now()->month)->count(),
                    'deaths_total' => $qAnimal()->where('status', 'DECEASED')->count(),
                ],
                'efficiency' => [
                    'stray_total' => $qStray()->count(),
                    'adopted' => $qAdoption()->where('status', 'ADOPTED')->count(),
                ],
            ];
        });

        return response()->json($data);
    }

    /**
     * Animales registrados por especie.
     */
    public function animalsBySpecies()
    {
        $data = Animal::select('species_id', DB::raw('count(*) as total'))
            ->with('species:id,name')
            ->groupBy('species_id')
            ->get()
            ->map(fn($row) => [
                'species' => $row->species->name ?? 'Sin especie',
                'total'   => $row->total,
            ]);

        return response()->json($data);
    }

    /**
     * Animales registrados por mes (último año).
     */
    public function animalsPerMonth()
    {
        $data = Animal::select(
                DB::raw('YEAR(created_at) as year'),
                DB::raw('MONTH(created_at) as month'),
                DB::raw('COUNT(*) as total')
            )
            ->where('created_at', '>=', now()->subYear())
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get();

        return response()->json($data);
    }

    /**
     * Participación por campaña.
     */
    public function campaignParticipation(Request $request)
    {
        $start = $request->start_date ? \Carbon\Carbon::parse($request->start_date)->startOfDay() : null;
        $end = $request->end_date ? \Carbon\Carbon::parse($request->end_date)->endOfDay() : null;

        $campaigns = Campaign::select('id', 'title', 'scheduled_at', 'status')
            ->withCount('participants')
            ->withCount(['participants as attended_count' => fn($q) => $q->where('attended', true)])
            ->when($start, fn($q) => $q->where('scheduled_at', '>=', $start))
            ->when($end, fn($q) => $q->where('scheduled_at', '<=', $end))
            ->orderByDesc('scheduled_at')
            ->get();

        return response()->json($campaigns);
    }

    /**
     * Vacunas próximas a vencer agrupadas por semana.
     */
    public function upcomingVaccinations()
    {
        $data = Vaccination::with(['animal:id,name,municipal_code', 'animal.owner:id,first_name,last_name,phone'])
            ->whereNotNull('next_dose_at')
            ->where('next_dose_at', '<=', today()->addDays(60))
            ->orderBy('next_dose_at')
            ->paginate(50);

        return response()->json($data);
    }

    /**
     * Reporte de animales callejeros por estado y zona.
     */
    public function strayAnimalsSummary()
    {
        $byStatus = StrayAnimal::select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->get();

        $bySpecies = StrayAnimal::select('species_id', DB::raw('count(*) as total'))
            ->with('species:id,name')
            ->groupBy('species_id')
            ->get()
            ->map(fn($r) => ['species' => $r->species->name ?? 'Desconocida', 'total' => $r->total]);

        return response()->json([
            'by_status'  => $byStatus,
            'by_species' => $bySpecies,
        ]);
    }

    /**
     * Reporte detallado de una campaña (rendimiento, inscripciones, especies, usuarios).
     */
    public function campaignReport($id)
    {
        $campaign = Campaign::findOrFail($id);
        
        // 1. Desglose de participantes por usuario
        // Traemos todos los participantes de la campaña
        $participantsQuery = \App\Models\CampaignParticipant::with(['user', 'animal.species'])
            ->where('campaign_id', $id);

        $participants = $participantsQuery->get();

        // Agrupamos por usuario para saber cuántos animales trajo cada uno
        $usersBreakdown = $participants->groupBy('user_id')->map(function ($userParticipants) {
            $user = $userParticipants->first()->user;
            return [
                'user_id' => $user->id,
                'name' => $user->first_name . ' ' . $user->last_name,
                'identity_document' => $user->identity_document,
                'animals_registered' => $userParticipants->count(),
                'animals_attended' => $userParticipants->where('attended', true)->count(),
                'user_created_at' => $user->created_at,
            ];
        })->values();

        // 2. Análisis de Pre-inscripciones y Usuarios Nuevos
        $campaignDate = \Carbon\Carbon::parse($campaign->scheduled_at);
        
        $preRegisteredUsers = 0;
        $preRegisteredAttended = 0;
        $walkInUsers = 0;
        $newUsersOnTheSpot = 0;

        foreach ($usersBreakdown as $u) {
            $userParticipants = $participants->where('user_id', $u['user_id']);
            
            // Un usuario es "Pre-inscrito" si tiene al menos un registro como ciudadano (animal_id es nulo)
            // Ya que cuando un veterinario registra una atención presencial, el animal_id siempre tiene valor.
            $isPreRegistered = $userParticipants->whereNull('animal_id')->count() > 0;
            
            if ($isPreRegistered) {
                $preRegisteredUsers++;
                if ($u['animals_attended'] > 0) {
                    $preRegisteredAttended++;
                }
            } else {
                $walkInUsers++;
            }

            // "Usuarios nuevos creados en ese momento" -> creados el mismo día de la campaña (o después)
            $userCreated = clone \Carbon\Carbon::parse($u['user_created_at']);
            if ($userCreated->isSameDay($campaignDate) || $userCreated->greaterThan($campaignDate)) {
                $newUsersOnTheSpot++;
            }
        }

        // 3. Desglose de animales (Perros vs Gatos) que ASISTIERON
        $attendedAnimals = $participants->where('attended', true);
        $dogsCount = 0;
        $catsCount = 0;
        $othersCount = 0;

        foreach ($attendedAnimals as $p) {
            $speciesName = strtolower($p->animal->species->name ?? '');
            if (str_contains($speciesName, 'perro') || str_contains($speciesName, 'canino')) {
                $dogsCount++;
            } elseif (str_contains($speciesName, 'gato') || str_contains($speciesName, 'felino')) {
                $catsCount++;
            } else {
                $othersCount++;
            }
        }

        return response()->json([
            'campaign' => [
                'title' => $campaign->title,
                'scheduled_at' => $campaign->scheduled_at,
                'location' => $campaign->location,
            ],
            'users_breakdown' => $usersBreakdown,
            'stats' => [
                'total_users' => $usersBreakdown->count(),
                'capacity' => $campaign->capacity,
                'pre_registered_users' => $preRegisteredUsers,
                'pre_registered_attended' => $preRegisteredAttended,
                'walk_in_users' => $walkInUsers,
                'new_users_on_the_spot' => $newUsersOnTheSpot,
                'attended_dogs' => $dogsCount,
                'attended_cats' => $catsCount,
                'attended_others' => $othersCount,
                'total_animals_registered' => $participants->count(),
                'total_animals_attended' => $attendedAnimals->count(),
            ]
        ]);
    }

    /**
     * Exportar data cruda para reportes (Excel/PDF)
     */
    public function exportRawData(Request $request)
    {
        $type = $request->get('type', 'animals');
        $start = $request->start_date ? \Carbon\Carbon::parse($request->start_date)->startOfDay() : null;
        $end = $request->end_date ? \Carbon\Carbon::parse($request->end_date)->endOfDay() : null;
        $species = $request->species_id;
        $gender = $request->gender;
        $status = $request->status; // useful for strays and users

        $data = collect([]);

        if ($type === 'animals') {
            $data = Animal::with(['species:id,name', 'breed:id,name', 'owner:id,first_name,last_name,identity_document,sector'])
                ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                ->when($species, fn($q) => $q->where('species_id', $species))
                ->when($gender, fn($q) => $q->where('gender', $gender))
                ->when($status, fn($q) => $q->where('status', $status))
                ->get()
                ->map(fn($a) => [
                    'Codigo' => $a->municipal_code,
                    'Nombre' => $a->name,
                    'Especie' => $a->species->name ?? '',
                    'Raza' => $a->breed->name ?? '',
                    'Sexo' => $a->gender === 'M' ? 'Macho' : ($a->gender === 'F' ? 'Hembra' : 'Otro'),
                    'Estado Reproductivo' => $a->reproductive_status,
                    'Estado' => $a->status,
                    'Propietario' => $a->owner ? ($a->owner->first_name . ' ' . $a->owner->last_name) : 'Sin registro',
                    'DNI Propietario' => $a->owner->identity_document ?? '',
                    'Ubicacion (Sector)' => $a->owner->sector ?? 'No especificado',
                    'Fecha Registro' => $a->created_at->format('Y-m-d')
                ]);
        } elseif ($type === 'users') {
            $data = User::with('roles')
                ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                ->when($status, fn($q) => $q->where('status', $status))
                ->get()
                ->map(fn($u) => [
                    'DNI' => $u->identity_document,
                    'Nombres' => $u->first_name,
                    'Apellidos' => $u->last_name,
                    'Email' => $u->email,
                    'Telefono' => $u->phone,
                    'Sector' => $u->sector ?? '',
                    'Rol' => $u->roles->pluck('name')->join(', '),
                    'Estado' => $u->status,
                    'Fecha Registro' => $u->created_at->format('Y-m-d')
                ]);
        } elseif ($type === 'strays') {
            $data = StrayAnimal::with(['species:id,name', 'breed:id,name'])
                ->when($start, fn($q) => $q->where('created_at', '>=', $start))
                ->when($end, fn($q) => $q->where('created_at', '<=', $end))
                ->when($species, fn($q) => $q->where('species_id', $species))
                ->when($status, fn($q) => $q->where('status', $status))
                ->get()
                ->map(fn($a) => [
                    'Codigo' => $a->code,
                    'Especie' => $a->species->name ?? '',
                    'Raza' => $a->breed->name ?? '',
                    'Sexo Aprox.' => $a->approx_gender === 'M' ? 'Macho' : ($a->approx_gender === 'F' ? 'Hembra' : 'Otro/Desconocido'),
                    'Color' => $a->color,
                    'Ubicacion (Reporte)' => $a->location,
                    'Estado' => $a->status,
                    'Fecha Reporte' => $a->created_at->format('Y-m-d')
                ]);
        } elseif ($type === 'campaigns') {
            $data = Campaign::withCount(['participants', 'participants as attended_count' => fn($q) => $q->where('attended', true)])
                ->when($start, fn($q) => $q->where('scheduled_at', '>=', $start))
                ->when($end, fn($q) => $q->where('scheduled_at', '<=', $end))
                ->when($status, fn($q) => $q->where('status', $status))
                ->get()
                ->map(fn($c) => [
                    'Titulo' => $c->title,
                    'Ubicacion' => $c->location,
                    'Fecha Programada' => \Carbon\Carbon::parse($c->scheduled_at)->format('Y-m-d H:i'),
                    'Estado' => $c->status,
                    'Inscritos' => $c->participants_count,
                    'Asistencias' => $c->attended_count,
                    'Tasa Asistencia (%)' => $c->participants_count > 0 ? round(($c->attended_count / $c->participants_count) * 100, 2) : 0
                ]);
        } elseif ($type === 'health') {
            $data = Vaccination::with(['animal:id,municipal_code,name', 'vaccineType'])
                ->when($start, fn($q) => $q->where('vaccination_date', '>=', $start))
                ->when($end, fn($q) => $q->where('vaccination_date', '<=', $end))
                ->get()
                ->map(fn($v) => [
                    'Codigo Animal' => $v->animal->municipal_code ?? '',
                    'Nombre Animal' => $v->animal->name ?? '',
                    'Tipo Procedimiento' => 'Vacunación',
                    'Detalle' => $v->vaccineType->name ?? 'Vacuna',
                    'Lote' => $v->lot_number ?? '',
                    'Fecha Aplicacion' => \Carbon\Carbon::parse($v->vaccination_date)->format('Y-m-d'),
                    'Proxima Dosis' => $v->next_dose_at ? \Carbon\Carbon::parse($v->next_dose_at)->format('Y-m-d') : 'No requiere',
                    'Observaciones' => $v->notes ?? ''
                ]);
        }

        return response()->json(['data' => $data]);
    }
}