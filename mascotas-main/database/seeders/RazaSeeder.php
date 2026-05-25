<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Raza;
use App\Models\Especie;

class RazaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $canes = Especie::where('nombre', 'CAN')->first();
        $felinos = Especie::where('nombre', 'FELINO')->first();

        $razasCanes = [
            ['especie_id' => $canes->id, 'nombre' => 'Labrador Retriever'],
            ['especie_id' => $canes->id, 'nombre' => 'Bulldog'],
            ['especie_id' => $canes->id, 'nombre' => 'Beagle'],
            ['especie_id' => $canes->id, 'nombre' => 'Poodle'],
            ['especie_id' => $canes->id, 'nombre' => 'Golden Retriever'],
        ];

        $razasFelinos = [
            ['especie_id' => $felinos->id, 'nombre' => 'Persa'],
            ['especie_id' => $felinos->id, 'nombre' => 'Siamés'],
            ['especie_id' => $felinos->id, 'nombre' => 'Maine Coon'],
            ['especie_id' => $felinos->id, 'nombre' => 'Bengalí'],
            ['especie_id' => $felinos->id, 'nombre' => 'Sphynx'],
        ];

        foreach ($razasCanes as $raza) {
            Raza::create($raza);
        }

        foreach ($razasFelinos as $raza) {
            Raza::create($raza);
        }
    }
}
