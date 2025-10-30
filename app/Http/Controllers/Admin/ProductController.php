<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with('supplier')->get();
        $suppliers = Supplier::all();
        return Inertia::render('Admin/InventoryManagement', [
            'products' => $products,
            'suppliers' => $suppliers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:255|unique:products,sku',
            'barcode' => 'nullable|string|max:255',
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'category' => 'nullable|string|max:255',
            'stock' => 'required|integer',
        ]);
        Product::create($validated);
        return redirect()->back()->with('success', 'Product created successfully!');
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:255|unique:products,sku,' . $product->id,
            'barcode' => 'nullable|string|max:255',
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'category' => 'nullable|string|max:255',
            'stock' => 'required|integer',
        ]);
        $product->update($validated);
        return redirect()->back()->with('success', 'Product updated successfully!');
    }

    public function destroy(Product $product)
    {
        $product->delete();
        return redirect()->back()->with('success', 'Product deleted successfully!');
    }

    public function getProducts()
    {
        $products = Product::select('id', 'name', 'sku', 'selling_price', 'stock')->get();
        return response()->json($products);
    }

    public function getInventoryData()
    {
        $products = Product::with('supplier')->get();
        $suppliers = Supplier::all();
        return response()->json([
            'products' => $products,
            'suppliers' => $suppliers,
        ]);
    }

    public function getLowStockProducts(Request $request)
    {
        // Get threshold from request or default to 10 (10 or less items)
        $threshold = $request->get('threshold', 10);
        
        // Get products with stock less than or equal to threshold
        $lowStockProducts = Product::select('id', 'name', 'sku', 'stock')
            ->where('stock', '<=', $threshold)
            ->orderBy('stock', 'asc')
            ->get()
            ->map(function ($product) {
                return [
                    'product' => $product->name,
                    'qty' => $product->stock,
                    'sku' => $product->sku
                ];
            });
        
        return response()->json($lowStockProducts);
    }

    public function getDeadStockProducts(Request $request)
    {
        // Get products that haven't been sold in the last week
        $oneWeekAgo = now()->subWeek();
        
        $deadStockProducts = Product::select('id', 'name', 'sku', 'stock', 'selling_price')
            ->whereDoesntHave('saleItems', function ($query) use ($oneWeekAgo) {
                $query->whereHas('sale', function ($saleQuery) use ($oneWeekAgo) {
                    $saleQuery->where('created_at', '>=', $oneWeekAgo)
                              ->where('status', 'completed');
                });
            })
            ->orderBy('name', 'asc')
            ->get()
            ->map(function ($product) {
                return [
                    'product' => $product->name,
                    'qty' => $product->stock,
                    'sku' => $product->sku,
                    'price' => $product->selling_price
                ];
            });
        
        return response()->json($deadStockProducts);
    }
}
