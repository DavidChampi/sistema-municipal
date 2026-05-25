<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistroControlParasitario extends Model
{
    use HasFactory;

    protected $fillable = [
        'animal_id',
        'tipo_parasito_id',
        'fecha_aplicacion',
        'fecha_proxima_aplicacion',
        'producto_utilizado',
        'dosis',
        'vetrinario',
        'notas'
    ];

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    public function tipoParasito()
    {
        return $this->belongsTo(TipoParasito::class);
    }
}
