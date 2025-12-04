<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function getProducts()
    {
        $products = Product::select('id', 'name', 'sku', 'barcode', 'cost_price', 'selling_price', 'stock')->get();
        return response()->json($products);
    }

    public function update(Request $request, Product $product)
    {
        $user = $request->user();
        $normalizedJob = strtolower(str_replace([' ', '-'], '_', (string) ($user->job ?? '')));
        if ($normalizedJob !== 'book_keeper') {
            abort(403, 'Unauthorized. Only Book Keeper can update products.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['required', 'string', 'max:255'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $product->update($validated);

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product->only(['id','name','sku','barcode','cost_price','selling_price','stock']),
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
            ->where('stock', '>', 0) // Only products with stock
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