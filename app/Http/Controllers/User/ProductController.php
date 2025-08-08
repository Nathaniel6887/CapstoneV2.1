<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Product;

class ProductController extends Controller
{
    public function getProducts()
    {
        $products = Product::select('id', 'name', 'sku', 'barcode', 'selling_price', 'stock')->get();
        return response()->json($products);
    }
} 