<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Admin routes
    Route::middleware(['role:admin'])->group(function () {
        Route::get('admin/dashboard', function () {
            return Inertia::render('Admin/Dashboard');
        })->name('admin.dashboard');
        
        Route::get('admin/inventory-management', [App\Http\Controllers\Admin\ProductController::class, 'index'])->name('admin.inventory-management');
        Route::post('admin/products', [App\Http\Controllers\Admin\ProductController::class, 'store'])->name('admin.products.store');
        Route::put('admin/products/{product}', [App\Http\Controllers\Admin\ProductController::class, 'update'])->name('admin.products.update');
        Route::delete('admin/products/{product}', [App\Http\Controllers\Admin\ProductController::class, 'destroy'])->name('admin.products.destroy');
        Route::post('admin/stock-adjustments', [App\Http\Controllers\Admin\StockAdjustmentController::class, 'store'])->name('admin.stock-adjustments.store');
        
        Route::get('admin/sales-and-reporting', function () {
            return Inertia::render('Admin/SalesAndReporting');
        })->name('admin.sales-and-reporting');

        Route::get('admin/sales-management', function () {
            return Inertia::render('Admin/SalesManagement');
        })->name('admin.sales-management');

        // Supplier Management
        Route::get('admin/supplier-management', function () {
            return Inertia::render('Admin/SupplierManagement', [
                'suppliers' => \App\Models\Supplier::with('orders')->get()
            ]);
        })->name('admin.supplier-management');

        // Order Management
        Route::post('admin/orders', [App\Http\Controllers\Admin\OrderController::class, 'store'])->name('admin.orders.store');
        Route::post('admin/orders/bulk', [App\Http\Controllers\Admin\OrderController::class, 'storeBulk'])->name('admin.orders.store-bulk');
        Route::put('admin/orders/update-status', [App\Http\Controllers\Admin\OrderController::class, 'updateStatus'])->name('admin.orders.update-status');
        Route::get('admin/suppliers/{supplier}/orders', [App\Http\Controllers\Admin\OrderController::class, 'getSupplierOrders'])->name('admin.suppliers.orders');
        Route::get('admin/orders/all', [App\Http\Controllers\Admin\OrderController::class, 'getAllOrders'])->name('admin.orders.all');

        // Sales endpoints
        Route::post('admin/sales', [App\Http\Controllers\SaleController::class, 'store'])->name('admin.sales.store');
        Route::post('admin/sales/{sale}/void', [App\Http\Controllers\SaleController::class, 'void'])->name('admin.sales.void');
        Route::get('admin/reports/supplier-spend', [App\Http\Controllers\SaleController::class, 'supplierSpend'])->name('admin.reports.supplier-spend');
        Route::get('admin/reports/stock-turnover', [App\Http\Controllers\SaleController::class, 'stockTurnover'])->name('admin.reports.stock-turnover');
        Route::get('admin/reports/profit-margins', [App\Http\Controllers\SaleController::class, 'profitMargins'])->name('admin.reports.profit-margins');
        Route::get('admin/reports/supplier-spend/export', [App\Http\Controllers\SaleController::class, 'exportSupplierSpend'])->name('admin.reports.supplier-spend.export');
        Route::get('admin/reports/stock-turnover/export', [App\Http\Controllers\SaleController::class, 'exportStockTurnover'])->name('admin.reports.stock-turnover.export');
        Route::get('admin/reports/profit-margins/export', [App\Http\Controllers\SaleController::class, 'exportProfitMargins'])->name('admin.reports.profit-margins.export');
        Route::get('admin/reports/sales-history/export', [App\Http\Controllers\SaleController::class, 'exportSalesHistory'])->name('admin.reports.sales-history.export');
        Route::get('admin/sales', [App\Http\Controllers\SaleController::class, 'getAllSales'])->name('admin.sales.index');
        Route::get('admin/sales/stats', [App\Http\Controllers\SaleController::class, 'getSalesStats'])->name('admin.sales.stats');
        Route::get('admin/products/list', [App\Http\Controllers\Admin\ProductController::class, 'getProducts'])->name('admin.products.list');
        Route::get('admin/inventory/data', [App\Http\Controllers\Admin\ProductController::class, 'getInventoryData'])->name('admin.inventory.data');
        Route::get('admin/products/low-stock', [App\Http\Controllers\Admin\ProductController::class, 'getLowStockProducts'])->name('admin.products.low-stock');
        Route::get('admin/products/dead-stock', [App\Http\Controllers\Admin\ProductController::class, 'getDeadStockProducts'])->name('admin.products.dead-stock');
        Route::get('admin/employees/list', [App\Http\Controllers\Admin\EmployeeController::class, 'getEmployees'])->name('admin.employees.list');
        Route::get('admin/suppliers/list', [App\Http\Controllers\Admin\SupplierController::class, 'getSuppliers'])->name('admin.suppliers.list');
        
        Route::get('admin/supplier-management', [App\Http\Controllers\Admin\SupplierController::class, 'index'])->name('admin.supplier-management');
        Route::post('admin/suppliers', [App\Http\Controllers\Admin\SupplierController::class, 'store'])->name('admin.suppliers.store');
        Route::put('admin/suppliers/{supplier}', [App\Http\Controllers\Admin\SupplierController::class, 'update'])->name('admin.suppliers.update');
        Route::delete('admin/suppliers/{supplier}', [App\Http\Controllers\Admin\SupplierController::class, 'destroy'])->name('admin.suppliers.destroy');
        
        Route::get('admin/manage-employee', [App\Http\Controllers\Admin\EmployeeController::class, 'index'])->name('admin.manage-employee');
        Route::post('admin/employees', [App\Http\Controllers\Admin\EmployeeController::class, 'store'])->name('admin.employees.store');
        Route::put('admin/employees/{user}', [App\Http\Controllers\Admin\EmployeeController::class, 'update'])->name('admin.employees.update');
        Route::delete('admin/employees/{user}', [App\Http\Controllers\Admin\EmployeeController::class, 'destroy'])->name('admin.employees.destroy');
        
        Route::get('admin/user-and-system-settings', function () {
            return Inertia::render('Admin/UserAndSystemSettings');
        })->name('admin.user-and-system-settings');

        // Settings endpoints
        Route::get('admin/settings', [App\Http\Controllers\Admin\SettingsController::class, 'index'])->name('admin.settings.index');
        Route::get('admin/settings/data', [App\Http\Controllers\Admin\SettingsController::class, 'getSettingsData'])->name('admin.settings.data');
        Route::get('admin/settings/stats', [App\Http\Controllers\Admin\SettingsController::class, 'getSystemStats'])->name('admin.settings.stats');
        
        // Role Management
        Route::post('admin/settings/roles', [App\Http\Controllers\Admin\SettingsController::class, 'storeRole'])->name('admin.settings.roles.store');
        Route::put('admin/settings/roles/{role}', [App\Http\Controllers\Admin\SettingsController::class, 'updateRole'])->name('admin.settings.roles.update');
        Route::delete('admin/settings/roles/{role}', [App\Http\Controllers\Admin\SettingsController::class, 'destroyRole'])->name('admin.settings.roles.destroy');
        
        // Permission Management
        Route::post('admin/settings/permissions', [App\Http\Controllers\Admin\SettingsController::class, 'storePermission'])->name('admin.settings.permissions.store');
        Route::put('admin/settings/permissions/{permission}', [App\Http\Controllers\Admin\SettingsController::class, 'updatePermission'])->name('admin.settings.permissions.update');
        Route::delete('admin/settings/permissions/{permission}', [App\Http\Controllers\Admin\SettingsController::class, 'destroyPermission'])->name('admin.settings.permissions.destroy');
        
        // Audit Logs
        Route::get('admin/settings/audit-logs', [App\Http\Controllers\Admin\SettingsController::class, 'getAuditLogs'])->name('admin.settings.audit-logs');
        
        // Data Export
        Route::get('admin/settings/export', [App\Http\Controllers\Admin\SettingsController::class, 'exportData'])->name('admin.settings.export');
        Route::get('admin/settings/export-database', [App\Http\Controllers\Admin\SettingsController::class, 'exportDatabase'])->name('admin.settings.export-database');
        Route::get('admin/manage-orders', function () {
            return Inertia::render('Admin/ManageOrders');
        })->name('admin.manage-orders');

        Route::get('admin/user-password', function () {
            return Inertia::render('Admin/UserPassword');
        })->name('admin.user-password');
    });

    // User routes
    Route::middleware(['role:user'])->group(function () {
        Route::get('user/dashboard', function () {
            return Inertia::render('Users/Dashboard');
        })->name('user.dashboard');
        
        Route::get('user/pos', function () {
            return Inertia::render('Users/PointOfSale');
        })->name('user.pos');
        
        Route::get('user/inventory', function () {
            return Inertia::render('Users/InventoryView');
        })->name('user.inventory');
        
        Route::get('user/my-sales', function () {
            return Inertia::render('Users/MySales');
        })->name('user.my-sales');
        
        Route::get('user/my-sales-data', [App\Http\Controllers\User\SaleController::class, 'userSales'])->name('user.my-sales.data');
        
        Route::get('user/profile', function () {
            return Inertia::render('Users/Profile');
        })->name('user.profile');
        
        Route::patch('user/profile', [App\Http\Controllers\Settings\ProfileController::class, 'update'])->name('user.profile.update');
        
        Route::get('user/help', function () {
            return Inertia::render('Users/Help');
        })->name('user.help');

        Route::get('user/products/list', [App\Http\Controllers\User\ProductController::class, 'getProducts'])->name('user.products.list');
        Route::get('user/products/low-stock', [App\Http\Controllers\User\ProductController::class, 'getLowStockProducts'])->name('user.products.low-stock');
        Route::get('user/products/dead-stock', [App\Http\Controllers\User\ProductController::class, 'getDeadStockProducts'])->name('user.products.dead-stock');
        Route::put('user/products/{product}', [App\Http\Controllers\User\ProductController::class, 'update'])->name('user.products.update');
        Route::post('user/sales', [App\Http\Controllers\User\SaleController::class, 'store'])->name('user.sales.store');
        Route::get('user/orders/incoming', [App\Http\Controllers\User\OrderController::class, 'getIncomingOrders'])->name('user.orders.incoming');
    });

    // Default dashboard route (redirects based on role)
    Route::get('dashboard', function () {
        $user = auth()->user();
        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        } else {
            return redirect()->route('user.dashboard');
        }
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

// Forgot password request collection (public)
Route::post('password/request', [App\Http\Controllers\Auth\PasswordRequestController::class, 'store'])->name('password.request.store');

// Admin API for managing password requests
Route::middleware(['auth', 'verified', 'role:admin'])->group(function () {
    Route::get('admin/password-requests', [App\Http\Controllers\Auth\PasswordRequestController::class, 'index'])->name('admin.password-requests.index');
    Route::post('admin/password-requests/{forgotPasswordRequest}/send', [App\Http\Controllers\Auth\PasswordRequestController::class, 'send'])->name('admin.password-requests.send');
    Route::post('admin/password-requests/set-temporary', [App\Http\Controllers\Auth\PasswordRequestController::class, 'setTemporary'])->name('admin.password-requests.set-temporary');
});
