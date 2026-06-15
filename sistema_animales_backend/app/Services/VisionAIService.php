<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;

class VisionAIService
{
    /**
     * Envía la imagen al microservicio de Python para análisis YOLO11.
     */
    public static function analyzeImage(UploadedFile $file)
    {
        $url = env('IA_VISION_URL', 'http://localhost:8000/api/v1/analyze');
        
        try {
            $response = Http::timeout(10)->attach(
                'file',
                file_get_contents($file->getRealPath()),
                $file->getClientOriginalName()
            )->post($url);

            if ($response->successful()) {
                return $response->json();
            }
            return null;
        } catch (\Exception $e) {
            Log::error('Error comunicándose con el microservicio de IA: ' . $e->getMessage());
            // Fallback: Si el servicio de IA está caído, no bloqueamos la subida obligatoriamente, 
            // devolvemos null para que el sistema principal decida si dejarlo pasar.
            return null;
        }
    }

    /**
     * Envía una imagen existente localmente al microservicio de Python.
     */
    public static function analyzeLocalFile(string $path)
    {
        $url = env('IA_VISION_URL', 'http://localhost:8000/api/v1/analyze');
        
        try {
            $response = Http::timeout(10)->attach(
                'file',
                file_get_contents($path),
                basename($path)
            )->post($url);

            if ($response->successful()) {
                return $response->json();
            }
            return null;
        } catch (\Exception $e) {
            Log::error('Error comunicándose con el microservicio de IA: ' . $e->getMessage());
            return null;
        }
    }
}
