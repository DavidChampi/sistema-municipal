<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FormaObtencion extends Model
{
    use HasFactory;
    
    protected $table = 'formas_obtencion';

    protected $fillable = [ 'nombre' ];

    public function animales()
    {
        return $this->hasMany(Animal::class);
    }
}
