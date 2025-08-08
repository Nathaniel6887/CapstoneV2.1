<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Create Permissions
        $permissions = [
            // Inventory Management
            ['name' => 'View Products', 'description' => 'Can view product list', 'module' => 'inventory', 'action' => 'view'],
            ['name' => 'Create Products', 'description' => 'Can create new products', 'module' => 'inventory', 'action' => 'create'],
            ['name' => 'Edit Products', 'description' => 'Can edit existing products', 'module' => 'inventory', 'action' => 'update'],
            ['name' => 'Delete Products', 'description' => 'Can delete products', 'module' => 'inventory', 'action' => 'delete'],
            ['name' => 'Manage Stock', 'description' => 'Can adjust stock levels', 'module' => 'inventory', 'action' => 'stock'],
            
            // Supplier Management
            ['name' => 'View Suppliers', 'description' => 'Can view supplier list', 'module' => 'suppliers', 'action' => 'view'],
            ['name' => 'Create Suppliers', 'description' => 'Can create new suppliers', 'module' => 'suppliers', 'action' => 'create'],
            ['name' => 'Edit Suppliers', 'description' => 'Can edit existing suppliers', 'module' => 'suppliers', 'action' => 'update'],
            ['name' => 'Delete Suppliers', 'description' => 'Can delete suppliers', 'module' => 'suppliers', 'action' => 'delete'],
            
            // Sales & Reporting
            ['name' => 'View Sales', 'description' => 'Can view sales data', 'module' => 'sales', 'action' => 'view'],
            ['name' => 'Create Sales', 'description' => 'Can create new sales', 'module' => 'sales', 'action' => 'create'],
            ['name' => 'Void Sales', 'description' => 'Can void sales transactions', 'module' => 'sales', 'action' => 'void'],
            ['name' => 'View Reports', 'description' => 'Can view business reports', 'module' => 'reports', 'action' => 'view'],
            ['name' => 'Export Data', 'description' => 'Can export system data', 'module' => 'reports', 'action' => 'export'],
            
            // User Management
            ['name' => 'View Users', 'description' => 'Can view user list', 'module' => 'users', 'action' => 'view'],
            ['name' => 'Create Users', 'description' => 'Can create new users', 'module' => 'users', 'action' => 'create'],
            ['name' => 'Edit Users', 'description' => 'Can edit existing users', 'module' => 'users', 'action' => 'update'],
            ['name' => 'Delete Users', 'description' => 'Can delete users', 'module' => 'users', 'action' => 'delete'],
            
            // System Settings
            ['name' => 'Manage Roles', 'description' => 'Can manage user roles', 'module' => 'settings', 'action' => 'roles'],
            ['name' => 'Manage Permissions', 'description' => 'Can manage system permissions', 'module' => 'settings', 'action' => 'permissions'],
            ['name' => 'View Audit Logs', 'description' => 'Can view system audit logs', 'module' => 'settings', 'action' => 'audit'],
            ['name' => 'System Configuration', 'description' => 'Can configure system settings', 'module' => 'settings', 'action' => 'config'],
        ];

        foreach ($permissions as $permission) {
            Permission::create($permission);
        }

        // Create Roles
        $adminRole = Role::create([
            'name' => 'Super Admin',
            'description' => 'Full system access with all permissions',
            'is_active' => true,
        ]);

        $managerRole = Role::create([
            'name' => 'Manager',
            'description' => 'Can manage inventory, suppliers, and view reports',
            'is_active' => true,
        ]);

        $staffRole = Role::create([
            'name' => 'Staff',
            'description' => 'Can view inventory and create sales',
            'is_active' => true,
        ]);

        // Assign permissions to roles
        $adminRole->permissions()->attach(Permission::all()); // All permissions

        $managerPermissions = Permission::whereIn('name', [
            'View Products', 'Create Products', 'Edit Products', 'Manage Stock',
            'View Suppliers', 'Create Suppliers', 'Edit Suppliers',
            'View Sales', 'Create Sales', 'Void Sales', 'View Reports', 'Export Data',
            'View Users', 'View Audit Logs'
        ])->pluck('id');
        $managerRole->permissions()->attach($managerPermissions);

        $staffPermissions = Permission::whereIn('name', [
            'View Products', 'View Suppliers', 'View Sales', 'Create Sales'
        ])->pluck('id');
        $staffRole->permissions()->attach($staffPermissions);
    }
}
