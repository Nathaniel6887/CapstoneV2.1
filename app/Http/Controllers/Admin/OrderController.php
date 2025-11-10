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
     * Create bulk orders (multiple products for a single supplier)
     */
    public function storeBulk(Request $request)
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'expected_delivery_date' => 'required|date|after:today',
            'notes' => 'nullable|string|max:500',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.product_name' => 'required|string|max:255',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $orders = [];
        $baseOrderCount = Order::whereDate('created_at', today())->count();
        
        foreach ($request->items as $index => $item) {
            // Generate unique order number for each item
            $orderNumber = 'ORD-' . date('Ymd') . '-' . str_pad($baseOrderCount + $index + 1, 4, '0', STR_PAD_LEFT);

            $order = Order::create([
                'order_number' => $orderNumber,
                'supplier_id' => $request->supplier_id,
                'product_id' => $item['product_id'],
                'product_name' => $item['product_name'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'total_amount' => $item['quantity'] * $item['unit_price'],
                'order_date' => now(),
                'expected_delivery_date' => $request->expected_delivery_date,
                'notes' => $request->notes,
                'status' => 'pending',
            ]);

            $orders[] = $order;
        }

        return response()->json([
            'success' => true,
            'message' => 'Bulk order created successfully',
            'orders' => $orders,
            'count' => count($orders)
        ]);
    }

    /**
     * Update the status of an order
     */
    public function updateStatus(Request $request)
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

        // Return JSON response for AJAX requests, otherwise redirect back
        if ($request->expectsJson() || $request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Order status updated successfully.',
                'order' => $order->load('supplier'),
            ]);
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