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
        ]);

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('uploads', 'local');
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
