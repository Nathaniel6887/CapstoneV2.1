<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StockAdjustment;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;

class StockAdjustmentController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'adjustment' => 'required|integer',
            'reason' => 'required|string|max:255',
        ]);
        $product = Product::findOrFail($validated['product_id']);
        $product->stock += $validated['adjustment'];
        $product->save();
        StockAdjustment::create([
            'product_id' => $product->id,
            'adjustment' => $validated['adjustment'],
            'reason' => $validated['reason'],
            'user_id' => Auth::id(),
        ]);
        return redirect()->back()->with('success', 'Stock adjusted successfully!');
    }
}
