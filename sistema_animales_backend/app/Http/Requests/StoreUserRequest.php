<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * ARCH-02: Centralized validation for user creation from admin panel.
 */
class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name'        => 'required|string|max:100',
            'last_name'         => 'required|string|max:100',
            'identity_document' => 'required|string|max:20|unique:users',
            'birth_date'        => 'nullable|date',
            'gender'            => ['nullable', Rule::in(['M', 'F', 'O'])],
            'phone'             => ['nullable', 'string', 'regex:/^9[0-9]{8}$/'],
            'email'             => 'nullable|email|unique:users',
            'username'          => ['nullable', 'string', 'max:50', 'unique:users', 'regex:/^[a-z]+\.[a-z]+$/'],
            'address'           => 'nullable|string|max:255',
            'sector'            => 'nullable|string|max:100',
            'password'          => 'required|string|min:8',
            'role'              => [
                'required',
                'string',
                'exists:roles,name',
                function ($attribute, $value, $fail) {
                    if (!auth()->user()->hasRole('ADMIN') && $value !== 'CITIZEN') {
                        $fail('No tienes permisos para asignar este rol. Solo puedes registrar cuentas ciudadanas.');
                    }
                },
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'identity_document.unique' => 'Este documento de identidad ya está registrado.',
            'email.unique'             => 'Este correo electrónico ya está registrado.',
            'username.unique'          => 'Este nombre de usuario ya está registrado.',
            'username.regex'           => 'El usuario debe tener el formato inicial.apellido (ejemplo: j.mamani) en minúsculas.',
        ];
    }
}
