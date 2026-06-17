<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use App\Models\User;

class ExportProductionSql extends Command
{
    protected $signature = 'siracom:export-sql {--file=data_para_produccion.sql}';
    protected $description = 'Exporta los ciudadanos, animales y catálogos a un archivo SQL para subir a producción';

    public function handle()
    {
        $fileName = $this->option('file');
        $filePath = base_path('../' . $fileName);
        
        $this->info("Generando archivo SQL en: " . $filePath);

        $sql = "-- Archivo de migración para Producción SIRACOM\n";
        $sql .= "-- Generado automáticamente\n\n";
        $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n";

        // 1. Exportar Especies
        $sql .= "-- Especies\n";
        $especies = DB::table('species')->get();
        foreach ($especies as $esp) {
            $sql .= "INSERT IGNORE INTO `species` (`id`, `name`, `active`, `created_at`, `updated_at`) VALUES (";
            $sql .= "{$esp->id}, " . DB::getPdo()->quote($esp->name) . ", " . ($esp->active ? 1 : 0) . ", " . DB::getPdo()->quote($esp->created_at) . ", " . DB::getPdo()->quote($esp->updated_at) . ");\n";
        }
        $sql .= "\n";

        // 2. Exportar Razas
        $sql .= "-- Razas\n";
        $razas = DB::table('breeds')->get();
        foreach ($razas as $raza) {
            $sql .= "INSERT IGNORE INTO `breeds` (`id`, `species_id`, `name`, `active`, `created_at`, `updated_at`) VALUES (";
            $sql .= "{$raza->id}, {$raza->species_id}, " . DB::getPdo()->quote($raza->name) . ", " . ($raza->active ? 1 : 0) . ", " . DB::getPdo()->quote($raza->created_at) . ", " . DB::getPdo()->quote($raza->updated_at) . ");\n";
        }
        $sql .= "\n";

        // 3. Exportar Vacunas
        if (DB::getSchemaBuilder()->hasTable('vaccine_catalogs')) {
            $sql .= "-- Vacunas\n";
            $vacunas = DB::table('vaccine_catalogs')->get();
            foreach ($vacunas as $vac) {
                $sql .= "INSERT IGNORE INTO `vaccine_catalogs` (`id`, `name`, `description`, `species_id`, `active`, `created_at`, `updated_at`) VALUES (";
                $sql .= "{$vac->id}, " . DB::getPdo()->quote($vac->name) . ", " . DB::getPdo()->quote($vac->description) . ", {$vac->species_id}, " . ($vac->active ? 1 : 0) . ", " . DB::getPdo()->quote($vac->created_at) . ", " . DB::getPdo()->quote($vac->updated_at) . ");\n";
            }
            $sql .= "\n";
        }

        // 4. Exportar Usuarios (SOLO CITIZENS)
        $sql .= "-- Usuarios (Solo Ciudadanos)\n";
        $roleId = DB::table('roles')->where('name', 'CITIZEN')->value('id');
        if (!$roleId) {
            $this->error("El rol CITIZEN no existe.");
            return Command::FAILURE;
        }

        $userIds = DB::table('model_has_roles')
            ->where('role_id', $roleId)
            ->where('model_type', 'App\\Models\\User')
            ->pluck('model_id')
            ->toArray();

        $users = DB::table('users')->whereIn('id', $userIds)->get();
        foreach ($users as $user) {
            $sql .= "INSERT IGNORE INTO `users` (`id`, `identity_document`, `first_name`, `last_name`, `email`, `phone`, `address`, `username`, `password`, `status`, `created_at`, `updated_at`) VALUES (";
            $sql .= "{$user->id}, " . DB::getPdo()->quote($user->identity_document) . ", " . DB::getPdo()->quote($user->first_name) . ", " . DB::getPdo()->quote($user->last_name) . ", " . DB::getPdo()->quote($user->email) . ", " . DB::getPdo()->quote($user->phone) . ", " . DB::getPdo()->quote($user->address) . ", " . DB::getPdo()->quote($user->username) . ", " . DB::getPdo()->quote($user->password) . ", " . DB::getPdo()->quote($user->status) . ", " . DB::getPdo()->quote($user->created_at) . ", " . DB::getPdo()->quote($user->updated_at) . ");\n";
            
            // Asignar rol
            $sql .= "INSERT IGNORE INTO `model_has_roles` (`role_id`, `model_type`, `model_id`) VALUES ({$roleId}, 'App\\\\Models\\\\User', {$user->id});\n";
        }
        $sql .= "\n";

        // 5. Exportar Animales (SIN FOTOS)
        $sql .= "-- Animales\n";
        $animals = DB::table('animals')->whereIn('user_id', $userIds)->get();
        foreach ($animals as $animal) {
            $breedId = $animal->breed_id ?: 'NULL';
            $sql .= "INSERT IGNORE INTO `animals` (`id`, `municipal_code`, `user_id`, `species_id`, `breed_id`, `name`, `gender`, `birth_date`, `color`, `size`, `reproductive_status`, `status`, `created_at`, `updated_at`) VALUES (";
            $sql .= "{$animal->id}, " . DB::getPdo()->quote($animal->municipal_code) . ", {$animal->user_id}, {$animal->species_id}, {$breedId}, " . DB::getPdo()->quote($animal->name) . ", " . DB::getPdo()->quote($animal->gender) . ", " . DB::getPdo()->quote($animal->birth_date) . ", " . DB::getPdo()->quote($animal->color) . ", " . DB::getPdo()->quote($animal->size) . ", " . DB::getPdo()->quote($animal->reproductive_status) . ", " . DB::getPdo()->quote($animal->status) . ", " . DB::getPdo()->quote($animal->created_at) . ", " . DB::getPdo()->quote($animal->updated_at) . ");\n";
        }
        $sql .= "\n";

        $sql .= "SET FOREIGN_KEY_CHECKS=1;\n";

        file_put_contents($filePath, $sql);
        $this->info("¡Exportación completada con éxito!");

        return Command::SUCCESS;
    }
}
