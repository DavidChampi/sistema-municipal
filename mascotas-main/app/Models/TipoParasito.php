<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TipoParasito extends Model
{
    use HasFactory;

    protected $fillable = [ 'nombre','descripcion' ];

    public function registroParasitos()
    {
        return $this->hasMany(RegistroControlParasitario::class);
    }
}
