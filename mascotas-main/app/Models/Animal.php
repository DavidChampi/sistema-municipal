<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;


class Animal extends Model
{
    use HasFactory;

    protected $table = 'animales';

    protected $fillable = [
        'propietario_id',
        'nombre',
        'foto',
        'especie_id',
        'raza_id',
        'fecha_nacimiento',
        'sexo_id',
        'color',
        'tamanio',
        'misma_residencia',
        'esterilizado',
        'forma_obtencion_id',
        'razon_tenencia_id',
        'tipo_identificacion_id',
        'diaco_no',
        'direccion',
    ];

    protected $appends = ['edad'];
    const CREATED_AT = 'fecha_registro';
    const UPDATED_AT = 'ultima_actualizacion';

    public function getEdadAttribute()
    {
        if (!$this->fecha_nacimiento) {
            return null;
        }

        $fechaNacimiento = Carbon::parse($this->fecha_nacimiento);
        $ahora = Carbon::now();

        $años = $ahora->year - $fechaNacimiento->year;
        $meses = $ahora->month - $fechaNacimiento->month;

        if ($meses < 0 || ($meses == 0 && $ahora->day < $fechaNacimiento->day)) {
            $años--;
            $meses = 12 + $meses;
        }

        if ($meses == 12) {
            $años++;
            $meses = 0;
        }


        if ($años == 0) {
            if ($meses == 0) {
                $dias = $ahora->diffInDays($fechaNacimiento);
                return $dias . ' ' . ($dias == 1 ? 'día' : 'días');
            }
            return $meses . ' ' . ($meses == 1 ? 'mes' : 'meses');
        }

        $edadString = $años . ' ' . ($años == 1 ? 'año' : 'años');
        if ($meses > 0) {
            $edadString .= ' y ' . $meses . ' ' . ($meses == 1 ? 'mes' : 'meses');
        }


        return $edadString;
    }

    public function propietario()
    {
        return $this->belongsTo(Propietario::class);
    }

    public function especie()
    {
        return $this->belongsTo(Especie::class);
    }

    public function raza()
    {
        return $this->belongsTo(Raza::class);
    }

    public function sexo()
    {
        return $this->belongsTo(Sexo::class);
    }

    public function formaObtencion()
    {
        return $this->belongsTo(FormaObtencion::class);
    }

    public function razonTenencia()
    {
        return $this->belongsTo(RazonTenencia::class);
    }

    public function tipoIdentificacion()
    {
        return $this->belongsTo(TipoIdentificacion::class);
    }

    public function registros()
    {
        return $this->hasMany(RegistroAnimal::class);
    }

    public function vacunaciones()
    {
        return $this->hasMany(RegistroVacunacion::class);
    }

    public function controlesParasitario()
    {
        return $this->hasMany(RegistroControlParasitario::class);
    }

    public function ultimoRegistro()
    {
        return $this->hasOne(RegistroAnimal::class)->latestOfMany('fecha_registro');
    }


}
