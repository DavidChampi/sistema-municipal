<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sexo extends Model
{
    use HasFactory;

    protected $fillable = [ 'nombre' ];
    public function animales()
    {
        return $this->hasMany(Animal::class);
    }
}
