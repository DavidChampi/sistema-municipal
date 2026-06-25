<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * ARCH-01: Controls exactly which user fields are exposed via API.
 * Prevents leaking recovery_token, internal timestamps, etc.
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                => $this->id,
            'first_name'        => $this->first_name,
            'last_name'         => $this->last_name,
            'full_name'         => $this->full_name,
            'identity_document' => $this->identity_document,
            'birth_date'        => $this->birth_date?->format('Y-m-d'),
            'gender'            => $this->gender,
            'phone'             => $this->phone,
            'email'             => $this->email,
            'username'          => $this->username,
            'address'           => $this->address,
            'sector'            => $this->sector,
            'status'            => $this->status,
            'last_login_at'     => $this->last_login_at?->toISOString(),
            'roles'             => $this->whenLoaded('roles', fn () =>
                $this->roles->map(fn($role) => ['id' => $role->id, 'name' => $role->name])
            ),
            'animals_count'          => $this->when(isset($this->animals_count), $this->animals_count),
            'has_security_questions' => $this->securityQuestions()->exists(),
            'created_at'             => $this->created_at?->toISOString(),
            'deleted_at'             => $this->deleted_at?->toISOString(),
        ];
    }
}
