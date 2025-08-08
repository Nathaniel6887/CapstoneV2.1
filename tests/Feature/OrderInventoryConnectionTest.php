<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Order;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Foundation\Testing\RefreshDatabase;

class OrderInventoryConnectionTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_marked_as_arrived_updates_inventory_stock()
    {
        // Create a supplier
        $supplier = Supplier::create([
            'name' => 'Test Supplier',
            'email' => 'test@supplier.com',
            'phone' => '1234567890',
            'address' => 'Test Address',
            'contact_person' => 'John Doe',
            'payment_terms' => 'Net 30',
            'product_categories' => ['Electronics'],
            'products_sold' => ['Test Product'],
            'lead_time_days' => 5,
        ]);

        // Create a product with initial stock
        $product = Product::create([
            'name' => 'Test Product',
            'sku' => 'TEST001',
            'cost_price' => 10.00,
            'selling_price' => 15.00,
            'supplier_id' => $supplier->id,
            'stock' => 50,
        ]);

        // Create an order
        $order = Order::create([
            'order_number' => 'ORD-20250101-0001',
            'supplier_id' => $supplier->id,
            'product_id' => $product->id,
            'product_name' => 'Test Product',
            'quantity' => 25,
            'unit_price' => 10.00,
            'total_amount' => 250.00,
            'order_date' => now(),
            'expected_delivery_date' => now()->addDays(5),
            'status' => 'shipped',
        ]);

        // Verify initial stock
        $this->assertEquals(50, $product->fresh()->stock);

        // Mark order as arrived
        $response = $this->withoutMiddleware()->put('/admin/orders/update-status', [
            'order_id' => $order->id,
            'status' => 'arrived',
            'notes' => 'Order received',
        ]);

        // Verify response
        $response->assertRedirect();

        // Verify stock was updated
        $this->assertEquals(75, $product->fresh()->stock); // 50 + 25

        // Verify order status was updated
        $this->assertEquals('arrived', $order->fresh()->status);
        $this->assertNotNull($order->fresh()->actual_delivery_date);
    }

    public function test_order_without_product_id_does_not_update_inventory()
    {
        // Create a supplier
        $supplier = Supplier::create([
            'name' => 'Test Supplier 2',
            'email' => 'test2@supplier.com',
            'phone' => '1234567891',
            'address' => 'Test Address 2',
            'contact_person' => 'Jane Doe',
            'payment_terms' => 'Net 30',
            'product_categories' => ['Electronics'],
            'products_sold' => ['Test Product'],
            'lead_time_days' => 5,
        ]);

        // Create a product with initial stock
        $product = Product::create([
            'name' => 'Test Product',
            'sku' => 'TEST002',
            'cost_price' => 10.00,
            'selling_price' => 15.00,
            'supplier_id' => $supplier->id,
            'stock' => 50,
        ]);

        // Create an order without product_id
        $order = Order::create([
            'order_number' => 'ORD-20250101-0002',
            'supplier_id' => $supplier->id,
            'product_id' => null, // No product_id
            'product_name' => 'Test Product',
            'quantity' => 25,
            'unit_price' => 10.00,
            'total_amount' => 250.00,
            'order_date' => now(),
            'expected_delivery_date' => now()->addDays(5),
            'status' => 'shipped',
        ]);

        // Verify initial stock
        $this->assertEquals(50, $product->fresh()->stock);

        // Mark order as arrived
        $response = $this->withoutMiddleware()->put('/admin/orders/update-status', [
            'order_id' => $order->id,
            'status' => 'arrived',
            'notes' => 'Order received',
        ]);

        // Verify response
        $response->assertRedirect();

        // Verify stock was NOT updated
        $this->assertEquals(50, $product->fresh()->stock);

        // Verify order status was updated
        $this->assertEquals('arrived', $order->fresh()->status);
    }
} 