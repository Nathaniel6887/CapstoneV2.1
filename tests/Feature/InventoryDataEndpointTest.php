<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Foundation\Testing\RefreshDatabase;

class InventoryDataEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_inventory_data_endpoint_returns_correct_structure()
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

        // Create a product
        $product = Product::create([
            'name' => 'Test Product',
            'sku' => 'TEST001',
            'cost_price' => 10.00,
            'selling_price' => 15.00,
            'supplier_id' => $supplier->id,
            'stock' => 50,
        ]);

        // Test the endpoint
        $response = $this->withoutMiddleware()->get('/admin/inventory/data');

        // Verify response
        $response->assertStatus(200);
        $response->assertJsonStructure([
            'products' => [
                '*' => [
                    'id',
                    'name',
                    'sku',
                    'barcode',
                    'cost_price',
                    'selling_price',
                    'supplier_id',
                    'stock',
                    'supplier' => [
                        'id',
                        'name',
                    ]
                ]
            ],
            'suppliers' => [
                '*' => [
                    'id',
                    'name',
                ]
            ]
        ]);

        // Verify data
        $data = $response->json();
        $this->assertCount(1, $data['products']);
        $this->assertCount(1, $data['suppliers']);
        $this->assertEquals('Test Product', $data['products'][0]['name']);
        $this->assertEquals(50, $data['products'][0]['stock']);
        $this->assertEquals('Test Supplier', $data['suppliers'][0]['name']);
    }
} 