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
} 