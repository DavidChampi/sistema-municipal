<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Species;
use App\Models\Breed;
use App\Models\CampaignType;
use App\Models\ProcedureType;
use App\Models\PostType;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        // ── Species ──────────────────────────────────────────────
        $canino = Species::firstOrCreate(['name' => 'Canino']);
        $felino = Species::firstOrCreate(['name' => 'Felino']);

        // ── Breeds ───────────────────────────────────────────────
        $dogBreeds = [
            'Mestizo', 'Labrador Retriever', 'Pastor Alemán', 'Bulldog Inglés', 'Bulldog Francés', 
            'Poodle (Caniche)', 'Chihuahua', 'Golden Retriever', 'Beagle', 'Yorkshire Terrier', 
            'Boxer', 'Dachshund (Salchicha)', 'Shih Tzu', 'Doberman', 'Schnauzer', 'Pug', 
            'Rottweiler', 'Husky Siberiano', 'Gran Danés', 'Pomerania', 'Boston Terrier', 
            'Bull Terrier', 'Collie', 'Dálmata', 'Pitbull', 'Cocker Spaniel', 'Bichón Frisé', 
            'San Bernardo', 'Pekinés'
        ];
        $catBreeds = [
            'Mestizo', 'Persa', 'Siamés', 'Angora', 'Maine Coon', 'Azul Ruso', 'Bengala', 
            'Esfinge (Sphynx)', 'Ragdoll', 'Británico de Pelo Corto', 'Scottish Fold', 
            'Abisinio', 'Birmano', 'Bobtail', 'Bosque de Noruega', 'Bombay', 'Exótico de Pelo Corto',
            'Pelo Corto Americano'
        ];

        foreach ($dogBreeds as $b) {
            Breed::firstOrCreate(['species_id' => $canino->id, 'name' => $b]);
        }
        foreach ($catBreeds as $b) {
            Breed::firstOrCreate(['species_id' => $felino->id, 'name' => $b]);
        }

        // ── Campaign Types ───────────────────────────────────────
        $campaignTypes = [
            ['name' => 'Vacunación',       'description' => 'Campaña de vacunación masiva'],
            ['name' => 'Vacunación Antirrábica', 'description' => 'Campaña específica para la prevención de la rabia'],
            ['name' => 'Esterilización',   'description' => 'Campaña de esterilización y castración'],
            ['name' => 'Desparasitación',  'description' => 'Campaña de desparasitación interna y externa'],
            ['name' => 'Adopción',         'description' => 'Feria y jornada de adopción'],
            ['name' => 'Censo',            'description' => 'Censo de animales de compañía en la zona'],
            ['name' => 'Identificación y Microchip', 'description' => 'Campaña de registro e implantación de microchip'],
            ['name' => 'Educación y Concientización', 'description' => 'Charlas y talleres sobre tenencia responsable'],
            ['name' => 'Atención Veterinaria Preventiva', 'description' => 'Consultas generales y revisión médica preventiva'],
            ['name' => 'Donación de Alimentos', 'description' => 'Recolección y distribución de comida para refugios o animales callejeros'],
            ['name' => 'Registro Canino/Felino', 'description' => 'Jornada para el registro oficial de mascotas en el municipio'],
            ['name' => 'Adiestramiento y Comportamiento', 'description' => 'Clases básicas de obediencia y socialización'],
            ['name' => 'Estética y Aseo', 'description' => 'Campañas de corte de uñas, corte de pelo y limpieza general'],
        ];
        foreach ($campaignTypes as $ct) {
            CampaignType::firstOrCreate(['name' => $ct['name']], $ct);
        }

        // ── Procedure Types ─────────────────────────────────────
        $procedureTypes = [
            ['name' => 'Esterilización',    'description' => 'Cirugía de esterilización', 'requires_detail' => false],
            ['name' => 'Desparasitación',   'description' => 'Aplicación de antiparasitario', 'requires_detail' => false],
            ['name' => 'Vacunación',        'description' => 'Aplicación de vacuna', 'requires_detail' => false],
            ['name' => 'Cirugía',           'description' => 'Procedimiento quirúrgico',  'requires_detail' => true],
            ['name' => 'Consulta Básica',   'description' => 'Consulta veterinaria de rutina', 'requires_detail' => true],
            ['name' => 'Emergencia',        'description' => 'Atención de emergencia',     'requires_detail' => true],
            ['name' => 'Estética (Corte de uñas)', 'description' => 'Corte de uñas y limpieza general', 'requires_detail' => false],
            ['name' => 'Colocación de vitaminas', 'description' => 'Aplicación de complejos vitamínicos', 'requires_detail' => false],
        ];
        foreach ($procedureTypes as $pt) {
            ProcedureType::firstOrCreate(['name' => $pt['name']], $pt);
        }

        // ── Post Types ──────────────────────────────────────────
        $postTypes = [
            ['name' => 'Noticia',           'description' => 'Noticias generales del sistema'],
            ['name' => 'Aviso de Pérdida',  'description' => 'Reporte de mascota perdida'],
            ['name' => 'Evento',            'description' => 'Evento o campaña próxima'],
            ['name' => 'Alerta',            'description' => 'Alerta sanitaria o de seguridad'],
        ];
        foreach ($postTypes as $pt) {
            PostType::firstOrCreate(['name' => $pt['name']], $pt);
        }
    }
}
