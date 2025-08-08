<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

class OrderController extends Controller
{
    /**
     * Create a new order
     */
    public function store(Request $request)
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'product_id' => 'required|exists:products,id',
            'product_name' => 'required|string|max:255',
            'quantity' => 'required|integer|min:1',
            'unit_price' => 'required|numeric|min:0',
            'expected_delivery_date' => 'required|date|after:today',
            'notes' => 'nullable|string|max:500',
        ]);

        // Generate unique order number
        $orderNumber = 'ORD-' . date('Ymd') . '-' . str_pad(Order::whereDate('created_at', today())->count() + 1, 4, '0', STR_PAD_LEFT);

        $order = Order::create([
            'order_number' => $orderNumber,
            'supplier_id' => $request->supplier_id,
            'product_id' => $request->product_id,
            'product_name' => $request->product_name,
            'quantity' => $request->quantity,
            'unit_price' => $request->unit_price,
            'total_amount' => $request->quantity * $request->unit_price,
            'order_date' => now(),
            'expected_delivery_date' => $request->expected_delivery_date,
            'notes' => $request->notes,
            'status' => 'pending',
        ]);

        return response()->json(['success' => true, 'order' => $order]);
    }

    /**
     * Update the status of an order
     */
    public function updateStatus(Request $request): RedirectResponse
    {
        $request->validate([
            'order_id' => 'required|integer|exists:orders,id',
            'status' => 'required|in:pending,confirmed,shipped,arrived,delayed,canceled',
            'notes' => 'nullable|string|max:500',
        ]);

        $order = Order::findOrFail($request->order_id);
        
        $order->update([
            'status' => $request->status,
            'notes' => $request->notes,
            'actual_delivery_date' => $request->status === 'arrived' ? now() : $order->actual_delivery_date,
        ]);

        // If the order is marked as arrived, update the product stock using product_id
        if ($request->status === 'arrived') {
            if ($order->product_id) {
                $product = \App\Models\Product::find($order->product_id);
                if ($product) {
                    $product->stock += $order->quantity;
                    $product->save();
                }
            }
        }

        return back()->with('success', 'Order status updated successfully.');
    }

    /**
     * Get orders for a specific supplier
     */
    public function getSupplierOrders($supplierId)
    {
        $orders = Order::where('supplier_id', $supplierId)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    /**
     * Get all orders with supplier info (for admin view)
     */
    public function getAllOrders()
    {
        $orders = \App\Models\Order::with('supplier')->orderBy('created_at', 'desc')->get();
        return response()->json($orders);
    }
} 