<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Traits\AuditLoggable;
use Illuminate\Http\Request;
use App\Models\User;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    use AuditLoggable;
    public function index()
    {
        $employees = User::all();
        return Inertia::render('Admin/ManageEmployee', [
            'employees' => $employees,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'job' => 'nullable|string|max:255',
            'role' => 'required|in:admin,user',
            'password' => 'required|string|min:6',
        ]);
        $validated['password'] = bcrypt($validated['password']);
        $user = User::create($validated);
        
        // Log the audit
        $this->logCreate('users', "Created new employee: {$user->name} ({$user->email})", [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'job' => $user->job,
        ]);
        
        return redirect()->back()->with('success', 'Employee created successfully!');
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'job' => 'nullable|string|max:255',
            'role' => 'required|in:admin,user',
            'password' => 'nullable|string|min:6',
        ]);
        
        // Store old values for audit log
        $oldValues = [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'job' => $user->job,
            'phone' => $user->phone,
            'address' => $user->address,
        ];
        
        if (!empty($validated['password'])) {
            $validated['password'] = bcrypt($validated['password']);
        } else {
            unset($validated['password']);
        }
        
        $user->update($validated);
        
        // Log the audit
        $this->logUpdate('users', "Updated employee: {$user->name} ({$user->email})", $oldValues, [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'job' => $user->job,
            'phone' => $user->phone,
            'address' => $user->address,
        ]);
        
        return redirect()->back()->with('success', 'Employee updated successfully!');
    }

    public function destroy(User $user)
    {
        // Store user info for audit log before deletion
        $userInfo = [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'job' => $user->job,
        ];
        
        $user->delete();
        
        // Log the audit
        $this->logDelete('users', "Deleted employee: {$userInfo['name']} ({$userInfo['email']})", $userInfo);
        
        return redirect()->back()->with('success', 'Employee deleted successfully!');
    }

    // Get all employees for dashboard API
    public function getEmployees()
    {
        $employees = User::select('id', 'name', 'email', 'role', 'phone', 'job')->get();
        return response()->json($employees);
    }
}
