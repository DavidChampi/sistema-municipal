<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistroVacunacion extends Model
{
    use HasFactory;

    protected $fillable = [
        'animal_id',
        'vacuna_id',
        'fecha_aplicacion',
        'fecha_proxima_aplicacion',
        'veterinario',
        'notas'
    ];
    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }
    public function vacuna()
    {
        return $this->belongsTo(Vacuna::class);
    }
}
