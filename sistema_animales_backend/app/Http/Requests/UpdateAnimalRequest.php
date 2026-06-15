<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * ARCH-02: Centralized validation for animal updates.
 */
class UpdateAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Gate::authorize in controller
    }

    public function rules(): array
    {
        return [
            'name'                 => 'sometimes|string|max:100',
            'species_id'           => 'sometimes|exists:species,id',
            'breed_id'             => 'nullable|exists:breeds,id',
            'gender'               => ['sometimes', Rule::in(['M', 'F', 'UNKNOWN'])],
            'birth_date'           => 'nullable|date|before_or_equal:today',
            'approximate_age'      => 'nullable|string|max:30',
            'color'                => 'nullable|string|max:100',
            'size'                 => ['nullable', Rule::in(['SMALL', 'MEDIUM', 'LARGE', 'GIANT'])],
            'reproductive_status'  => ['nullable', Rule::in(['INTACT', 'SPAYED', 'NEUTERED', 'UNKNOWN'])],
            'distinctive_features' => 'nullable|string',
            'notes'                => 'nullable|string',
        ];
    }
}
