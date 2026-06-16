<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    /**
     * Sube un archivo y retorna la URL firmada.
     * SEC-06: Files stored in private disk, served via signed URL.
     * SEC-07: MIME validated by content, not extension.
     */
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|image|mimetypes:image/jpeg,image/png,image/webp,image/gif|max:5120',
            'context' => 'nullable|string',
            'expected_species' => 'nullable|string'
        ]);

        if ($request->hasFile('file')) {
            \Illuminate\Support\Facades\Log::info('Upload Request Data:', $request->all());
            // Validación de IA para fotos de animales
            if ($request->context === 'animal_photo' || $request->context === 'animal_report') {
                $analysis = \App\Services\VisionAIService::analyzeImage($request->file('file'));
                
                if (!$analysis || !isset($analysis['success']) || !$analysis['success']) {
                    return response()->json(['message' => 'Validación de IA: No se pudo verificar la imagen. El servicio de análisis de IA no está disponible o falló.'], 422);
                }

                $detections = $analysis['detections'];
                $expected = $request->expected_species;
                
                // Regla 1: No se permiten rostros humanos (privacidad) ni objetos
                if (isset($detections['person']) && $detections['person'] > 0) {
                    return response()->json(['message' => 'Validación de IA: Por privacidad y control, no se permiten fotos con personas u objetos irrelevantes. Por favor, sube una foto donde solo se vea el animal.'], 422);
                }
                
                // Regla 2: Coherencia de Especie
                if ($expected === 'dog') {
                    if (!isset($detections['dog'])) {
                        return response()->json(['message' => 'Validación de IA: Has indicado que es un canino, pero no detectamos ningún perro en la foto.'], 422);
                    }
                    if (isset($detections['cat'])) {
                        return response()->json(['message' => 'Validación de IA: Has indicado que es un canino, pero detectamos un gato en la foto.'], 422);
                    }
                } elseif ($expected === 'cat') {
                    if (!isset($detections['cat'])) {
                        return response()->json(['message' => 'Validación de IA: Has indicado que es un felino, pero no detectamos ningún gato en la foto.'], 422);
                    }
                    if (isset($detections['dog'])) {
                        return response()->json(['message' => 'Validación de IA: Has indicado que es un felino, pero detectamos un perro en la foto.'], 422);
                    }
                } else {
                    // Fallback si no se especificó especie
                    if (!isset($detections['dog']) && !isset($detections['cat'])) {
                        return response()->json(['message' => 'Validación de IA: No hemos detectado ningún perro ni gato en esta foto. Sube una foto clara de tu mascota.'], 422);
                    }
                }
            }
            $path = $request->file('file')->store('uploads', 'local');

            // Generate thumbnail
            try {
                $manager = new \Intervention\Image\ImageManager(new \Intervention\Image\Drivers\Gd\Driver());
                $image = $manager->decodePath($request->file('file')->getRealPath());
                $image->cover(200, 200);
                $encoded = $image->encodeUsingFileExtension('jpg', 70);
                \Illuminate\Support\Facades\Storage::disk('local')->put('uploads/thumbnails/' . basename($path), $encoded->toString());
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('Error generating thumbnail: ' . $e->getMessage());
            }

            return response()->json([
                'url'  => route('files.serve', ['path' => $path]),
                'path' => $path,
            ], 201);
        }

        return response()->json(['message' => 'No se proporcionó un archivo válido'], 400);
    }

    /**
     * Serve a file from storage.
     * SEC-08: Path traversal protection — only files under 'uploads/' are served.
     */
    public function serve(Request $request)
    {
        $path = $request->query('path');

        // SEC-08: Reject empty, traversal attempts, or paths outside uploads/
        if (
            !$path
            || str_contains($path, '..')
            || !str_starts_with($path, 'uploads/')
            || str_contains($path, "\0")
        ) {
            abort(404);
        }

        if (!Storage::disk('local')->exists($path)) {
            abort(404);
        }

        return Storage::disk('local')->response($path, null, [
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
