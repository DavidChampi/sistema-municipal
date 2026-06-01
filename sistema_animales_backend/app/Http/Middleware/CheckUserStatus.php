<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckUserStatus
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (auth()->check()) {
            $user = auth()->user();
            
            if ($user->status === 'SUSPENDED') {
                // Opcionalmente podemos revocar tokens
                $user->tokens()->delete();
                
                return response()->json([
                    'message' => 'Tu cuenta ha sido suspendida. Por favor, comunícate con la Oficina de Tecnologías de la Información (OTI).',
                    'code' => 'ACCOUNT_SUSPENDED'
                ], 403);
            }
            
            if ($user->status === 'INACTIVE') {
                $user->tokens()->delete();
                
                return response()->json([
                    'message' => 'Tu cuenta está inactiva.',
                    'code' => 'ACCOUNT_INACTIVE'
                ], 403);
            }
        }

        return $next($request);
    }
}
