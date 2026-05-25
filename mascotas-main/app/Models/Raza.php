<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Raza extends Model
{
    use HasFactory;

    protected $fillable = [ 'especie_id', 'nombre' ];


    public $timestamps = false;

    public function especie()
    {
        return $this->belongsTo(Especie::class);
    }
    public function animales()
    {
        return $this->hasMany(Animal::class);
    }
}
