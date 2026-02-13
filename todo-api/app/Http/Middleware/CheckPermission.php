<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, $permissionKey): Response
    {
        // 1. Giriş yapmamışsa durdur
        if (!auth()->check()) {
            return response()->json(['message' => 'Giriş yapmalısınız.'], 401);
        }

        $user = auth()->user();

        // 2. Yetki kontrolü (User modelindeki hasPermission fonksiyonu)
        if (!$user->hasPermission($permissionKey)) {
            return response()->json(['message' => 'Bu işlem için yetkiniz yok: ' . $permissionKey], 403);
        }

        return $next($request);
    }
}