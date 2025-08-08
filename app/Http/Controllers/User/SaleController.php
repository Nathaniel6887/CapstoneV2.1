<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SaleController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
        ]);

        $user = Auth::user();
        $sale = Sale::create([
            'user_id' => $user->id,
            'total' => collect($validated['items'])->sum(function($item) {
                return $item['price'] * $item['quantity'];
            }),
        ]);

        foreach ($validated['items'] as $item) {
            SaleItem::create([
                'sale_id' => $sale->id,
                'product_id' => $item['product_id'],
                'quantity' => $item['quantity'],
                'price' => $item['price'],
                'total' => $item['price'] * $item['quantity'],
            ]);
            // Decrement product stock
            Product::where('id', $item['product_id'])->decrement('stock', $item['quantity']);
        }

        return response()->json(['success' => true, 'sale_id' => $sale->id]);
    }

    public function userSales(Request $request)
    {
        $user = auth()->user();
        $range = $request->query('range', 'day');
        $query = $user->sales()->with(['items.product']);

        switch ($range) {
            case 'day':
                $query->whereDate('created_at', now()->toDateString());
                break;
            case 'week':
                $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
                break;
            case 'month':
                $query->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year);
                break;
            case 'year':
                $query->whereYear('created_at', now()->year);
                break;
        }

        $sales = $query->orderBy('created_at', 'desc')->get();
        return response()->json($sales);
    }
} 