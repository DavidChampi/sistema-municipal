<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EstadoRegistro extends Model
{
    use HasFactory;

    protected $table = 'estados_registro';

    protected $fillable = [ 'nombre' ];

    public function registros()
    {
        return $this->hasMany(RegistroAnimal::class,'estado_id');
    }
}
