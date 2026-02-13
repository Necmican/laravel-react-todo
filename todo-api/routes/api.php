<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TodoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController; 

// 1. HERKESE AÇIK ROTALAR (Giriş Yapma)
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// 2. KİLİTLİ ROTALAR (Sadece Giriş Yapanlar)
Route::middleware('auth:sanctum')->group(function () {

    // --- TODO ROTALARI ---
    Route::get('/todos', [TodoController::class, 'index']);
    Route::post('/todos', [TodoController::class, 'store']);
    Route::put('/todos/{todo}', [TodoController::class, 'update']);
    Route::delete('/todos/{todo}', [TodoController::class, 'destroy']);

    // --- ADMIN ROTALARI ---
    
    Route::get('/admin/users', [AdminController::class, 'getAllUsers']);           // Listele
    Route::post('/admin/users', [AdminController::class, 'createUser']);          // Ekle
    Route::put('/admin/users/{id}', [AdminController::class, 'updateUser']);      // Güncelle
    Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);   // Sil
    Route::get('/admin/permissions', [AdminController::class, 'getAllPermissions']); // İzinleri Çek
    
    // Kullanıcı Bilgisi (Opsiyonel)
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});