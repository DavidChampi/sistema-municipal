<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Animal;
use App\Models\Especie;
use App\Models\Raza;
use App\Models\CampaignType;
use Spatie\Permission\Models\Role;

class MigrateLegacyData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'siracom:migrate-legacy';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Migra datos (usuarios, mascotas, catalogos) desde la BD antigua a SIRACOM';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // 1. Check if connection exists
        try {
            DB::connection('legacy')->getPdo();
        } catch (\Exception $e) {
            $this->error("No se pudo conectar a la base de datos 'legacy'. Error: " . $e->getMessage());
            $this->error("Asegúrate de haber creado la BD 'siracom_legacy' y haber importado el SQL antiguo.");
            $this->error("También asegúrate de configurar DB_CONNECTION_LEGACY en tu .env");
            return Command::FAILURE;
        }

        $this->info("Iniciando migración desde siracom_legacy...");

        // Desactivar restricciones de llaves foráneas temporalmente
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        $this->migrateCatalogos();
        // $this->migrateAdmins(); // DESACTIVADO POR PETICIÓN DEL USUARIO
        $this->migratePropietarios();
        $this->migrateAnimales();

        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->info("¡Migración completada con éxito!");
        return Command::SUCCESS;
    }

    private function migrateAdmins()
    {
        $this->info("Migrando Administradores...");
        $admins = DB::connection('legacy')->table('administradores')->get();
        $role = Role::firstOrCreate(['name' => 'ADMIN']);

        foreach ($admins as $admin) {
            $user = User::updateOrCreate(
                ['email' => $admin->email],
                [
                    'identity_document' => 'ADMIN-' . $admin->admin_id,
                    'first_name' => $admin->username,
                    'last_name' => '',
                    'username' => $admin->username,
                    'password' => $admin->password, // Se asume que usa Bcrypt compatible
                    'created_at' => $admin->created_at,
                    'status' => 'ACTIVE'
                ]
            );
            
            if (!$user->hasRole('ADMIN')) {
                $user->assignRole($role);
            }
        }
        $this->info("Administradores migrados: " . $admins->count());
    }

    private function migratePropietarios()
    {
        $this->info("Migrando Propietarios (Ciudadanos)...");
        $propietarios = DB::connection('legacy')->table('propietarios')->get();
        $role = Role::firstOrCreate(['name' => 'CITIZEN']);

        foreach ($propietarios as $prop) {
            // Generar username si no tiene (usamos DNI o email pre-arroba)
            $username = $prop->dni ?? explode('@', $prop->email ?? 'user_'.uniqid())[0];
            $dni = $prop->dni ?: 'LEGACY-' . $prop->id;

            $user = null;
            if ($prop->email) {
                $user = User::where('email', $prop->email)->first();
            }
            if (!$user) {
                $user = User::where('identity_document', $dni)->first();
            }

            if ($user) {
                // Update missing fields
                if (!$user->identity_document || str_starts_with($user->identity_document, 'ADMIN-')) {
                    $user->identity_document = $dni;
                }
                if (!$user->phone && $prop->celular) $user->phone = $prop->celular;
                if (!$user->address && $prop->direccion) $user->address = $prop->direccion;
                if (!$user->last_name && $prop->apellidos) $user->last_name = $prop->apellidos;
                if ($user->first_name === $user->username && $prop->nombres) $user->first_name = $prop->nombres;
                $user->save();
            } else {
                $user = User::create([
                    'identity_document' => $dni,
                    'first_name' => $prop->nombres ?: 'Sin Nombre',
                    'last_name' => $prop->apellidos ?: '',
                    'email' => $prop->email,
                    'phone' => $prop->celular,
                    'address' => $prop->direccion,
                    'username' => $username,
                    'password' => $prop->password ?: bcrypt('12345678'),
                    'created_at' => $prop->fecha_registro,
                    'updated_at' => $prop->ultima_actualizacion,
                    'status' => 'ACTIVE'
                ]);
            }

            if (!$user->hasRole('CITIZEN')) {
                $user->assignRole($role);
            }
        }
        $this->info("Ciudadanos migrados: " . $propietarios->count());
    }

    private $speciesMap = [];
    private $breedMap = [];

    private function migrateCatalogos()
    {
        $this->info("Migrando Catálogos (Especies, Razas, Vacunas)...");

        $speciesNameMapping = [
            'CAN' => 'Canino',
            'FELINO' => 'Felino'
        ];

        // Especies
        $especies = DB::connection('legacy')->table('especies')->get();
        foreach ($especies as $esp) {
            $mappedEspName = $speciesNameMapping[$esp->nombre] ?? $esp->nombre;
            $newEsp = \App\Models\Species::firstOrCreate(
                ['name' => $mappedEspName]
            );
            $this->speciesMap[$esp->id] = $newEsp->id;
        }

        $breedNameMapping = [
            'Chusquito' => 'Mestizo',
            'Criollo' => 'Mestizo',
            'Cruce' => 'Mestizo',
            'Shitzu' => 'Shih Tzu',
            'Schanauzer' => 'Schnauzer',
            'Pastor Aleman' => 'Pastor Alemán',
            'Poodle' => 'Poodle (Caniche)',
            'Bulldog' => 'Bulldog Inglés',
            'Cocker' => 'Cocker Spaniel',
            'Bengalí' => 'Bengala',
            'Sphynx' => 'Esfinge (Sphynx)',
            'Pequinez' => 'Pekinés',
            'Ruso blanco' => 'Azul Ruso', // Asumiendo Azul Ruso como equivalente
            'Pelo corto americano' => 'Pelo Corto Americano' // Agregaremos esta al seeder
        ];

        // Razas
        $razas = DB::connection('legacy')->table('razas')->get();
        foreach ($razas as $raza) {
            $mappedName = $breedNameMapping[$raza->nombre] ?? $raza->nombre;

            $newRaza = \App\Models\Breed::firstOrCreate(
                [
                    'species_id' => $this->speciesMap[$raza->especie_id] ?? 1,
                    'name' => $mappedName
                ]
            );
            $this->breedMap[$raza->id] = $newRaza->id;
        }

        // Vacunas
        if (class_exists('App\Models\VaccineCatalog')) {
            $vacunas = DB::connection('legacy')->table('vacunas')->get();
            foreach ($vacunas as $vac) {
                \App\Models\VaccineCatalog::firstOrCreate(
                    ['name' => $vac->nombre],
                    [
                        'description' => $vac->descripcion,
                        'species_id' => 1 // Asumiremos perro por defecto
                    ]
                );
            }
        }
        
        $this->info("Catálogos migrados.");
    }

    private function migrateAnimales()
    {
        $this->info("Migrando Animales...");
        $animales = DB::connection('legacy')->table('animales')->get();
        $count = 0;

        foreach ($animales as $animal) {
            $propLegacy = DB::connection('legacy')->table('propietarios')->where('id', $animal->propietario_id)->first();
            if (!$propLegacy) continue;

            $nuevoUser = User::where('identity_document', $propLegacy->dni)->first();
            if (!$nuevoUser) continue;

            $gender = $animal->sexo_id == 1 ? 'M' : ($animal->sexo_id == 2 ? 'F' : 'UNKNOWN');
            $reproductive_status = 'INTACT';
            if ($animal->esterilizado) {
                $reproductive_status = $gender == 'M' ? 'NEUTERED' : ($gender == 'F' ? 'SPAYED' : 'UNKNOWN');
            }
            
            $size = 'MEDIUM';
            if (strtolower($animal->tamanio) == 'pequeño') $size = 'SMALL';
            if (strtolower($animal->tamanio) == 'grande') $size = 'LARGE';

            $munCode = $animal->diaco_no ?: 'LEGACY-' . $animal->id;
            if (preg_match('/N\.(\d+)/', $munCode, $m)) {
                $munCode = 'MDSJ-' . $m[1];
            } else {
                $munCode = substr($munCode, 0, 20);
            }

            $newAnimal = Animal::updateOrCreate(
                ['name' => $animal->nombre, 'user_id' => $nuevoUser->id],
                [
                    'municipal_code' => $munCode,
                    'species_id' => $this->speciesMap[$animal->especie_id] ?? 1,
                    'breed_id' => $this->breedMap[$animal->raza_id] ?? null,
                    'birth_date' => $animal->fecha_nacimiento,
                    'gender' => $gender,
                    'color' => $animal->color,
                    'size' => $size,
                    'reproductive_status' => $reproductive_status,
                    'created_at' => $animal->fecha_registro,
                    'updated_at' => $animal->ultima_actualizacion
                ]
            );

            // Migrar foto si existe - DESACTIVADO POR PETICIÓN DEL USUARIO
            /*
            if ($animal->foto && class_exists('App\Models\AnimalPhoto')) {
                \App\Models\AnimalPhoto::firstOrCreate([
                    'animal_id' => $newAnimal->id,
                    'path' => $animal->foto,
                    'is_cover' => true
                ]);
            }
            */

            $count++;
        }
        $this->info("Animales migrados: " . $count);
    }
}
