<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Carbon\Carbon;

class BackupController extends Controller
{
    private $disk = 'local';
    private $folder = 'backups';

    public function index()
    {
        if (!Storage::disk($this->disk)->exists($this->folder)) {
            Storage::disk($this->disk)->makeDirectory($this->folder);
        }

        $files = Storage::disk($this->disk)->files($this->folder);
        $backups = [];

        foreach ($files as $file) {
            if (pathinfo($file, PATHINFO_EXTENSION) === 'sql') {
                $backups[] = [
                    'name' => basename($file),
                    'size' => Storage::disk($this->disk)->size($file),
                    'created_at' => Carbon::createFromTimestamp(Storage::disk($this->disk)->lastModified($file))->toIso8601String()
                ];
            }
        }

        // Sort by newest first
        usort($backups, function($a, $b) {
            return $b['created_at'] <=> $a['created_at'];
        });

        return response()->json(['data' => $backups]);
    }

    public function store()
    {
        if (!Storage::disk($this->disk)->exists($this->folder)) {
            Storage::disk($this->disk)->makeDirectory($this->folder);
        }

        $filename = 'siracom_backup_' . date('Y-m-d_H-i-s') . '.sql';
        $path = Storage::disk($this->disk)->path($this->folder . '/' . $filename);

        $dbHost = config('database.connections.mysql.host', '127.0.0.1');
        $dbPort = config('database.connections.mysql.port', '3306');
        $dbUser = config('database.connections.mysql.username');
        $dbPass = config('database.connections.mysql.password');
        $dbName = config('database.connections.mysql.database');

        $command = [
            'mariadb-dump',
            '-h', $dbHost,
            '-P', $dbPort,
            '-u', $dbUser,
            '--no-tablespaces',
            '--skip-ssl',
        ];

        if (!empty($dbPass)) {
            $command[] = '-p' . $dbPass;
        }

        $command[] = $dbName;

        try {
            $process = new Process($command);
            $process->setTimeout(300); // 5 minutes max
            $process->mustRun();
            
            file_put_contents($path, $process->getOutput());
            
            return response()->json([
                'message' => 'Backup generado correctamente',
                'file' => $filename
            ], 201);
        } catch (ProcessFailedException $e) {
            // Fallback to mysqldump
            try {
                $command[0] = 'mysqldump';
                $process = new Process($command);
                $process->setTimeout(300);
                $process->mustRun();
                
                file_put_contents($path, $process->getOutput());
                
                return response()->json([
                    'message' => 'Backup generado correctamente',
                    'file' => $filename
                ], 201);
            } catch (ProcessFailedException $e2) {
                return response()->json([
                    'message' => 'Error al generar el backup',
                    'error' => $e2->getMessage()
                ], 500);
            }
        }
    }

    public function download($filename)
    {
        $path = $this->folder . '/' . basename($filename);
        if (!Storage::disk($this->disk)->exists($path)) {
            return response()->json(['message' => 'Archivo no encontrado'], 404);
        }

        return Storage::disk($this->disk)->download($path);
    }

    public function destroy($filename)
    {
        $path = $this->folder . '/' . basename($filename);
        if (Storage::disk($this->disk)->exists($path)) {
            Storage::disk($this->disk)->delete($path);
            return response()->json(['message' => 'Backup eliminado']);
        }

        return response()->json(['message' => 'Archivo no encontrado'], 404);
    }
}
