<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Propietario extends Authenticatable
{
    use Notifiable;

    protected $fillable = [
        'nombres',
        'apellidos',
        'dni',
        'celular',
        'profesion',
        'direccion',
        'email',
        'password'
    ];

    const CREATED_AT = 'fecha_registro';
    const UPDATED_AT = 'ultima_actualizacion';

    protected $hidden = ['password', 'remember_token'];
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    
    public function animales()
    {
        return $this->hasMany(Animal::class);
    }
}
