<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistroAnimal extends Model
{
    public $timestamps = false;
    use HasFactory;

    protected $table = 'registros_animales';

    protected $fillable = [
        'animal_id',
        'fecha_registro',
        'estado_id',
        'notas'];

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    public function estado()
    {
        return $this->belongsTo(EstadoRegistro::class,'estado_id');
    }
}
