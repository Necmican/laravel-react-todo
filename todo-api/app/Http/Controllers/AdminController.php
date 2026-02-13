<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Permission;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule; 

class AdminController extends Controller
{
    // TÜM KULLANICILARI GETİR
    public function getAllUsers()
    {
        $users = User::with('permissions')->orderBy('id', 'desc')->get();
        return response()->json($users);
    }

    // YENİ KULLANICI OLUŞTUR
    public function createUser(Request $request)
    {
        $fields = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'nullable|string|in:admin,user',
            'permissions' => 'array' 
        ]);

        $user = User::create([
            'name' => $fields['name'],
            'email' => $fields['email'],
            'password' => Hash::make($fields['password']),
            'role' => $request->role ?? 'user'
        ]);

        if ($request->has('permissions')) {
            $perms = Permission::whereIn('key', $fields['permissions'])->get();
            $user->permissions()->sync($perms);
        }

        Log::info("Yeni kullanıcı oluşturuldu", [
            'admin_id' => auth()->id(),
            'user_id' => $user->id,
            'permissions' => $request->permissions
        ]);

        return response()->json([
            'message' => 'Kullanıcı başarıyla oluşturuldu ve yetkiler atandı.',
            'user' => $user->load('permissions')
        ], 201);  
    }

    // KULLANICI GÜNCELLE
    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        
        $fields = $request->validate([
            'name' => 'sometimes|required|string',
            'email' => ['sometimes', 'required', 'email', Rule::unique('users')->ignore($user->id)],
            'password' => 'sometimes|required|string|min:6',
            'role' => 'nullable|string|in:admin,user',
            'permissions' => 'array'
        ]);

        if (isset($fields['name'])) {
            $user->name = $fields['name'];
        }
        if (isset($fields['email'])) {
            $user->email = $fields['email'];
        }
        if (isset($fields['password'])) {
            $user->password = Hash::make($fields['password']);
        }
        if (isset($fields['role'])) {
            $user->role = $fields['role'];
        }
        
        $user->save();

        // Yetkileri güncelle
        if ($request->has('permissions')) {
            $perms = Permission::whereIn('key', $fields['permissions'])->get();
            $user->permissions()->sync($perms);
        }

        Log::info("Kullanıcı güncellendi", [
            'admin_id' => auth()->id(),
            'user_id' => $user->id,
            'permissions' => $request->permissions ?? 'Yok'
        ]);

        return response()->json([
            'message' => 'Kullanıcı başarıyla güncellendi.',
            'user' => $user->load('permissions')
        ]);
    }

    // KULLANICI SİL
    public function deleteUser($id)
    {
        $user = User::findOrFail($id);

        // Güvenlik: Kendini silemezsin
        if($user->id === auth()->id()) {
            return response()->json(['message' => 'Kendi hesabınızı silemezsiniz.'], 400);
        }
        
        $user->delete();

        Log::info("Kullanıcı silindi", [
            'admin_id' => auth()->id(),
            'user_id' => $user->id
        ]);

       
        return response()->json(['message' => 'Kullanıcı silindi.']);
    }
    public function getAllPermissions()
    {
        return response()->json(\App\Models\Permission::all());
    }


}