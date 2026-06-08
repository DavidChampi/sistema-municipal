<?php

namespace App\Http\Controllers;

use App\Models\Species;
use App\Models\Breed;
use App\Models\CampaignType;
use App\Models\ProcedureType;
use App\Models\PostType;
use App\Models\VaccineCatalog;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;

/**
 * Gestiona todos los catálogos de configuración del sistema.
 * Acceso: ADMIN
 */
class CatalogController extends Controller
{
    // ══════════════════════════════════════════════════════════════════════
    // SPECIES
    // ══════════════════════════════════════════════════════════════════════

    public function speciesIndex()
    {
        return response()->json(
            Cache::remember('catalog:species', 3600, fn () => Species::with('breeds')->get()->toArray())
        );
    }

    public function speciesStore(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:50|unique:species']);
        Cache::forget('catalog:species');
        return response()->json(Species::create($data), 201);
    }

    public function speciesUpdate(Request $request, Species $species)
    {
        $data = $request->validate([
            'name'   => ['sometimes','string','max:50', Rule::unique('species')->ignore($species->id)],
            'active' => 'sometimes|boolean',
        ]);
        $species->update($data);
        Cache::forget('catalog:species');
        return response()->json($species->fresh());
    }

    public function speciesDestroy(Request $request, Species $species)
    {
        $request->validate(['password' => 'required|string']);
        
        if (!Hash::check($request->password, $request->user()->password)) {
            return response()->json(['message' => 'Contraseña incorrecta'], 403);
        }

        if ($species->breeds()->count() > 0) {
            return response()->json(['message' => 'No se puede eliminar porque tiene razas asociadas'], 422);
        }

        $species->delete();
        Cache::forget('catalog:species');
        return response()->json(['message' => 'Especie eliminada correctamente']);
    }

    // ══════════════════════════════════════════════════════════════════════
    // BREEDS
    // ══════════════════════════════════════════════════════════════════════

    public function breedsBySpecies(Species $species)
    {
        return response()->json($species->breeds()->active()->get());
    }

    public function breedStore(Request $request)
    {
        $data = $request->validate([
            'species_id' => 'required|exists:species,id',
            'name'       => 'required|string|max:100',
        ]);
        return response()->json(Breed::create($data), 201);
    }

    public function breedUpdate(Request $request, Breed $breed)
    {
        $data = $request->validate([
            'name'   => 'sometimes|string|max:100',
            'active' => 'sometimes|boolean',
        ]);
        $breed->update($data);
        return response()->json($breed->fresh());
    }

    public function breedDestroy(Request $request, Breed $breed)
    {
        $request->validate(['password' => 'required|string']);
        
        if (!Hash::check($request->password, $request->user()->password)) {
            return response()->json(['message' => 'Contraseña incorrecta'], 403);
        }

        $breed->delete();
        return response()->json(['message' => 'Raza eliminada correctamente']);
    }

    // ══════════════════════════════════════════════════════════════════════
    // CAMPAIGN TYPES
    // ══════════════════════════════════════════════════════════════════════

    public function campaignTypes()
    {
        return response()->json(
            Cache::remember('catalog:campaign-types', 3600, fn () => CampaignType::active()->get()->toArray())
        );
    }

    public function campaignTypeStore(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:80|unique:campaign_types',
            'description' => 'nullable|string|max:255',
            'icon'        => 'nullable|string|max:50',
        ]);
        $campaignType = CampaignType::create($data);
        Cache::forget('catalog:campaign-types');
        return response()->json($campaignType, 201);
    }

    public function campaignTypeUpdate(Request $request, CampaignType $campaignType)
    {
        $data = $request->validate([
            'name'        => ['sometimes', 'string', 'max:80', Rule::unique('campaign_types')->ignore($campaignType->id)],
            'description' => 'nullable|string|max:255',
            'icon'        => 'nullable|string|max:50',
            'active'      => 'sometimes|boolean',
        ]);
        $campaignType->update($data);
        Cache::forget('catalog:campaign-types');
        return response()->json($campaignType->fresh());
    }

    public function campaignTypeDestroy(Request $request, CampaignType $campaignType)
    {
        $request->validate(['password' => 'required|string']);
        
        if (!Hash::check($request->password, $request->user()->password)) {
            return response()->json(['message' => 'Contraseña incorrecta'], 403);
        }

        $campaignType->delete();
        Cache::forget('catalog:campaign-types');
        return response()->json(['message' => 'Tipo de campaña eliminado correctamente']);
    }

    // ══════════════════════════════════════════════════════════════════════
    // PROCEDURE TYPES
    // ══════════════════════════════════════════════════════════════════════

    public function procedureTypes()
    {
        return response()->json(
            Cache::remember('catalog:procedure-types', 3600, fn () => ProcedureType::where('active', true)->get()->toArray())
        );
    }

    public function procedureTypeStore(Request $request)
    {
        $data = $request->validate([
            'name'            => 'required|string|max:80|unique:procedure_types',
            'description'     => 'required|string|max:255',
            'requires_detail' => 'sometimes|boolean',
        ]);
        $procedureType = ProcedureType::create($data);
        Cache::forget('catalog:procedure-types');
        return response()->json($procedureType, 201);
    }

    public function procedureTypeUpdate(Request $request, ProcedureType $procedureType)
    {
        $data = $request->validate([
            'name'            => 'required|string|max:80|unique:procedure_types,name,' . $procedureType->id,
            'description'     => 'required|string|max:255',
            'requires_detail' => 'sometimes|boolean',
            'active'          => 'sometimes|boolean',
        ]);
        $procedureType->update($data);
        Cache::forget('catalog:procedure-types');
        return response()->json($procedureType);
    }

    public function procedureTypeDestroy(ProcedureType $procedureType)
    {
        try {
            $procedureType->delete();
            Cache::forget('catalog:procedure-types');
            return response()->json(['message' => 'Deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'No se puede eliminar porque está en uso.'], 400);
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // POST TYPES
    // ══════════════════════════════════════════════════════════════════════

    public function postTypes()
    {
        return response()->json(
            Cache::remember('catalog:post-types', 3600, fn () => PostType::where('active', true)->get()->toArray())
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // VACCINE CATALOG
    // ══════════════════════════════════════════════════════════════════════

    public function vaccineCatalog(Request $request)
    {
        $speciesId = $request->species_id;
        $cacheKey = $speciesId ? "catalog:vaccines:species:{$speciesId}" : 'catalog:vaccines:all';

        $vaccines = Cache::remember($cacheKey, 3600, fn () =>
            VaccineCatalog::active()
                ->when($speciesId, fn($q) => $q->where(function ($q) use ($speciesId) {
                    $q->where('species_id', $speciesId)->orWhereNull('species_id');
                }))
                ->with('species')
                ->get()
                ->toArray()
        );

        return response()->json($vaccines);
    }

    public function vaccineCatalogStore(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'description' => 'required|string',
            'species_id'  => 'nullable|exists:species,id',
        ]);
        $vaccine = VaccineCatalog::create($data);
        Cache::forget('catalog:vaccines:all');
        return response()->json($vaccine, 201);
    }

    public function vaccineCatalogUpdate(Request $request, VaccineCatalog $vaccineCatalog)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'description' => 'required|string',
            'species_id'  => 'nullable|exists:species,id',
            'active'      => 'sometimes|boolean',
        ]);
        $vaccineCatalog->update($data);
        Cache::forget('catalog:vaccines:all');
        return response()->json($vaccineCatalog);
    }

    public function vaccineCatalogDestroy(VaccineCatalog $vaccineCatalog)
    {
        try {
            $vaccineCatalog->delete();
            Cache::forget('catalog:vaccines:all');
            return response()->json(['message' => 'Deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'No se puede eliminar porque está en uso.'], 400);
        }
    }
}