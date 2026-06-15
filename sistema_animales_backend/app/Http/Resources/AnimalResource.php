<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * ARCH-01: Controls exposed animal fields.
 */
class AnimalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                  => $this->id,
            'user_id'             => $this->user_id,
            'municipal_code'      => $this->municipal_code,
            'species_id'          => $this->species_id,
            'breed_id'            => $this->breed_id,
            'name'                => $this->name,
            'gender'              => $this->gender,
            'birth_date'          => $this->birth_date?->format('Y-m-d'),
            'approximate_age'     => $this->approximate_age,
            'color'               => $this->color,
            'size'                => $this->size,
            'reproductive_status' => $this->reproductive_status,
            'distinctive_features'=> $this->distinctive_features,
            'status'              => $this->status,
            'notes'               => $this->notes,
            'death_date'          => $this->when($this->status === 'DECEASED', $this->death_date?->format('Y-m-d')),
            'death_reason'        => $this->when($this->status === 'DECEASED', $this->death_reason),
            'species'             => $this->whenLoaded('species', fn () => [
                'id'   => $this->species->id,
                'name' => $this->species->name,
            ]),
            'breed'               => $this->whenLoaded('breed', fn () => $this->breed ? [
                'id'   => $this->breed->id,
                'name' => $this->breed->name,
            ] : null),
            'owner'               => new UserResource($this->whenLoaded('owner')),
            'cover_photo'         => $this->whenLoaded('coverPhoto', fn () => $this->coverPhoto ? [
                'id'  => $this->coverPhoto->id,
                'url' => $this->coverPhoto->path,
            ] : null),
            'photos'              => $this->whenLoaded('photos', fn () =>
                $this->photos->map(fn ($p) => [
                    'id'       => $p->id,
                    'url'      => $p->path,
                    'is_cover' => $p->is_cover,
                ])
            ),
            'vaccinations_count'  => $this->when(isset($this->vaccinations_count), $this->vaccinations_count),
            'created_at'          => $this->created_at?->toISOString(),
            'updated_at'          => $this->updated_at?->toISOString(),
        ];
    }
}
