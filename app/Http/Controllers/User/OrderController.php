<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Get incoming orders (orders that haven't arrived yet)
     * These are orders with status: pending, confirmed, shipped, or delayed
     */
    public function getIncomingOrders()
    {
        $orders = Order::with('supplier')
            ->whereIn('status', ['pending', 'confirmed', 'shipped', 'delayed'])
            ->where('expected_delivery_date', '>=', now()->toDateString())
            ->orderBy('expected_delivery_date', 'asc')
            ->get();

        return response()->json($orders);
    }
}

