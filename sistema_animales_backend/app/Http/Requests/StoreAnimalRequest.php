<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * ARCH-02: Centralized validation for animal creation.
 */
class StoreAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Gate::authorize in controller
    }

    public function rules(): array
    {
        return [
            'user_id'              => 'required|exists:users,id',
            'species_id'           => 'required|exists:species,id',
            'breed_id'             => 'nullable|exists:breeds,id',
            'name'                 => 'required|string|max:100',
            'gender'               => ['required', Rule::in(['M', 'F', 'UNKNOWN'])],
            'birth_date'           => 'nullable|date|before_or_equal:today',
            'approximate_age'      => 'nullable|string|max:30',
            'color'                => 'nullable|string|max:100',
            'size'                 => ['nullable', Rule::in(['SMALL', 'MEDIUM', 'LARGE', 'GIANT'])],
            'reproductive_status'  => ['nullable', Rule::in(['INTACT', 'SPAYED', 'NEUTERED', 'UNKNOWN'])],
            'distinctive_features' => 'nullable|string',
            'notes'                => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'user_id.required'   => 'Se requiere el propietario del animal.',
            'species_id.required'=> 'Se requiere la especie.',
            'name.required'      => 'Se requiere el nombre del animal.',
            'gender.required'    => 'Se requiere el género.',
        ];
    }
}
