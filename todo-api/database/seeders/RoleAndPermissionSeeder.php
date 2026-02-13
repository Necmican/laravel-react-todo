<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Permission;
use Illuminate\Support\Facades\Hash;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        // 1. İZİNLER
        $permissions = [
            'user_view'   => 'Kullanıcıları Görüntüleme',
            'user_create' => 'Kullanıcı Oluşturma',
            'user_update' => 'Kullanıcı Güncelleme',
            'user_delete' => 'Kullanıcı Silme',
            'todo_view'   => 'Todo Görüntüleme',
            'todo_create' => 'Todo Oluşturma',
            'todo_update' => 'Todo Güncelleme',
            'todo_delete' => 'Todo Silme',
        ];

        foreach ($permissions as $key => $name) {
            Permission::create([
                'key' => $key,
                'name' => $name
            ]);
        }

        // 2. ADMIN
        User::create([
            'name' => 'Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'admin']);

    
    }
}