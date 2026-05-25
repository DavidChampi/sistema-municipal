<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RazonTenencia extends Model
{
    use HasFactory;

    protected $table = 'razones_tenencia';

    protected $fillable = [ 'nombre' ];

    public function animales()
    {
        return $this->hasMany(Animal::class);
    }
}
