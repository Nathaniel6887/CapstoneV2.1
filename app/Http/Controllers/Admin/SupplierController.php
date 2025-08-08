<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupplierController extends Controller
{
    public function index()
    {
        $suppliers = Supplier::all();
        
        return Inertia::render('Admin/SupplierManagement', [
            'suppliers' => $suppliers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:suppliers,email',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'contact_person' => 'required|string|max:255',
            'lead_time_days' => 'required|integer|min:1',
            'payment_terms' => 'required|string|max:255',
            'product_categories' => 'required|array',
            'products_sold' => 'required|array',
            'status' => 'required|in:active,inactive',
        ]);

        Supplier::create($validated);

        return redirect()->back()->with('success', 'Supplier created successfully!');
    }

    public function update(Request $request, Supplier $supplier)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:suppliers,email,' . $supplier->id,
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'contact_person' => 'required|string|max:255',
            'lead_time_days' => 'required|integer|min:1',
            'payment_terms' => 'required|string|max:255',
            'product_categories' => 'required|array',
            'products_sold' => 'required|array',
            'status' => 'required|in:active,inactive',
        ]);

        $supplier->update($validated);

        return redirect()->back()->with('success', 'Supplier updated successfully!');
    }

    public function destroy(Supplier $supplier)
    {
        $supplier->delete();

        return redirect()->back()->with('success', 'Supplier deleted successfully!');
    }

    // Get all suppliers for dashboard API
    public function getSuppliers()
    {
        $suppliers = Supplier::select('id', 'name', 'email', 'status')->get();
        return response()->json($suppliers);
    }
}
