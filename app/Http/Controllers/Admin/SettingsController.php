<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Traits\AuditLoggable;
use App\Models\Role;
use App\Models\Permission;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Auth;

class SettingsController extends Controller
{
    use AuditLoggable;
    public function index()
    {
        $roles = Role::with('permissions')->get();
        $permissions = Permission::select('id', 'name', 'description', 'module', 'action')->get();
        $users = User::select('id', 'name', 'email', 'role')->get();
        $auditLogs = AuditLog::with('user:id,name')
            ->latest()
            ->take(50)
            ->get();
        
        return Inertia::render('Admin/UserAndSystemSettings', [
            'roles' => $roles,
            'permissions' => $permissions,
            'users' => $users,
            'auditLogs' => $auditLogs,
        ]);
    }

    // API method for frontend to fetch settings data
    public function getSettingsData()
    {
        $roles = Role::with('permissions')->get();
        $permissions = Permission::select('id', 'name', 'description', 'module', 'action')->get();
        $users = User::select('id', 'name', 'email', 'role')->get();
        $auditLogs = AuditLog::with('user:id,name')
            ->latest()
            ->take(50)
            ->get();
        
        return response()->json([
            'roles' => $roles,
            'permissions' => $permissions,
            'users' => $users,
            'auditLogs' => $auditLogs,
        ]);
    }

    // Role Management
    public function storeRole(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name',
            'description' => 'nullable|string',
            'permissions' => 'array',
            'is_active' => 'boolean',
        ]);

        $role = Role::create($validated);
        
        if (isset($validated['permissions'])) {
            $role->permissions()->attach($validated['permissions']);
        }

        // Log the audit
        $this->logCreate('roles', "Created new role: {$role->name}", [
            'name' => $role->name,
            'description' => $role->description,
            'permissions_count' => count($validated['permissions'] ?? []),
        ]);

        return response()->json(['success' => true, 'role' => $role->load('permissions')]);
    }

    public function updateRole(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name,' . $role->id,
            'description' => 'nullable|string',
            'permissions' => 'array',
            'is_active' => 'boolean',
        ]);

        // Store old values for audit log
        $oldValues = [
            'name' => $role->name,
            'description' => $role->description,
            'permissions_count' => $role->permissions()->count(),
        ];

        $role->update($validated);
        
        if (isset($validated['permissions'])) {
            $role->permissions()->sync($validated['permissions']);
        }

        // Log the audit
        $this->logUpdate('roles', "Updated role: {$role->name}", $oldValues, [
            'name' => $role->name,
            'description' => $role->description,
            'permissions_count' => count($validated['permissions'] ?? []),
        ]);

        return response()->json(['success' => true, 'role' => $role->load('permissions')]);
    }

    public function destroyRole(Role $role)
    {
        // Store role info for audit log before deletion
        $roleInfo = [
            'name' => $role->name,
            'description' => $role->description,
            'permissions_count' => $role->permissions()->count(),
        ];
        
        $role->delete();
        
        // Log the audit
        $this->logDelete('roles', "Deleted role: {$roleInfo['name']}", $roleInfo);
        
        return response()->json(['success' => true]);
    }

    // Permission Management
    public function storePermission(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:permissions,name',
            'description' => 'nullable|string',
            'module' => 'required|string|max:50',
            'action' => 'required|string|max:50',
            'is_active' => 'boolean',
        ]);

        $permission = Permission::create($validated);
        
        // Log the audit
        $this->logCreate('permissions', "Created new permission: {$permission->name}", [
            'name' => $permission->name,
            'module' => $permission->module,
            'action' => $permission->action,
        ]);
        
        return response()->json(['success' => true, 'permission' => $permission]);
    }

    public function updatePermission(Request $request, Permission $permission)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:permissions,name,' . $permission->id,
            'description' => 'nullable|string',
            'module' => 'required|string|max:50',
            'action' => 'required|string|max:50',
            'is_active' => 'boolean',
        ]);

        // Store old values for audit log
        $oldValues = [
            'name' => $permission->name,
            'module' => $permission->module,
            'action' => $permission->action,
        ];

        $permission->update($validated);
        
        // Log the audit
        $this->logUpdate('permissions', "Updated permission: {$permission->name}", $oldValues, [
            'name' => $permission->name,
            'module' => $permission->module,
            'action' => $permission->action,
        ]);
        
        return response()->json(['success' => true, 'permission' => $permission]);
    }

    public function destroyPermission(Permission $permission)
    {
        // Store permission info for audit log before deletion
        $permissionInfo = [
            'name' => $permission->name,
            'module' => $permission->module,
            'action' => $permission->action,
        ];
        
        $permission->delete();
        
        // Log the audit
        $this->logDelete('permissions', "Deleted permission: {$permissionInfo['name']}", $permissionInfo);
        
        return response()->json(['success' => true]);
    }

    // Audit Logs
    public function getAuditLogs(Request $request)
    {
        $query = AuditLog::with('user');
        
        if ($request->user_id) {
            $query->where('user_id', $request->user_id);
        }
        
        if ($request->module) {
            $query->where('module', $request->module);
        }
        
        if ($request->action) {
            $query->where('action', $request->action);
        }
        
        if ($request->date_from) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        
        if ($request->date_to) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $perPage = $request->get('per_page', 10);
        $auditLogs = $query->latest()->paginate($perPage);
        return response()->json($auditLogs);
    }

    // Data Export
    public function exportData(Request $request)
    {
        $type = $request->get('type', 'all');
        $data = [];

        switch ($type) {
            case 'users':
                $data = User::all();
                break;
            case 'products':
                $data = DB::table('products')->get();
                break;
            case 'suppliers':
                $data = DB::table('suppliers')->get();
                break;
            case 'sales':
                $data = DB::table('sales')->get();
                break;
            case 'audit_logs':
                $data = AuditLog::with('user')->get();
                break;
            case 'all':
                $data = [
                    'users' => User::all(),
                    'products' => DB::table('products')->get(),
                    'suppliers' => DB::table('suppliers')->get(),
                    'sales' => DB::table('sales')->get(),
                    'audit_logs' => AuditLog::with('user')->get(),
                ];
                break;
        }

        return response()->json([
            'success' => true,
            'data' => $data,
            'exported_at' => now(),
            'type' => $type,
        ]);
    }

    // System Statistics
    public function getSystemStats()
    {
        $stats = [
            'total_users' => User::count(),
            'total_products' => DB::table('products')->count(),
            'total_suppliers' => DB::table('suppliers')->count(),
            'total_sales' => DB::table('sales')->count(),
            'total_audit_logs' => AuditLog::count(),
            'recent_activities' => AuditLog::with('user')->latest()->take(10)->get(),
            'user_roles' => DB::table('users')->select('role', DB::raw('count(*) as count'))->groupBy('role')->get(),
        ];

        return response()->json($stats);
    }

    /**
     * Download a full database backup as SQL.
     */
    public function exportDatabase()
    {
        // Only allow for admin users
        if (!Auth::user() || !Auth::user()->hasRole('admin')) {
            abort(403, 'Unauthorized');
        }

        $db = config('database.connections.mysql');
        $filename = 'database_backup_' . now()->format('Y_m_d_His') . '.sql';
        $path = storage_path('app/' . $filename);

        $command = sprintf(
            'mysqldump --user=%s --password=%s --host=%s %s > %s',
            escapeshellarg($db['username']),
            escapeshellarg($db['password']),
            escapeshellarg($db['host']),
            escapeshellarg($db['database']),
            escapeshellarg($path)
        );

        $result = null;
        $output = null;
        exec($command, $output, $result);

        if ($result !== 0 || !file_exists($path)) {
            return response()->json(['error' => 'Database export failed.'], 500);
        }

        return response()->download($path)->deleteFileAfterSend(true);
    }
}
