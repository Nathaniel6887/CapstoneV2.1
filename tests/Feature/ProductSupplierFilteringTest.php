<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Foundation\Testing\RefreshDatabase;

class ProductSupplierFilteringTest extends TestCase
{
    use RefreshDatabase;

    public function test_products_are_properly_associated_with_suppliers()
    {
        // Create a supplier
        $supplier = Supplier::create([
            'name' => 'ToolMasters Inc.',
            'email' => 'contact@toolmasters.com',
            'phone' => '1234567890',
            'address' => 'Test Address',
            'contact_person' => 'John Smith',
            'payment_terms' => 'Net 30',
            'product_categories' => ['Hand Tools', 'Power Tools'],
            'products_sold' => ['Hammer', 'Screwdriver Set', 'Electric Drill'],
            'lead_time_days' => 7,
        ]);

        // Create products for this supplier
        $product1 = Product::create([
            'name' => 'Hammer',
            'sku' => 'HAM001',
            'cost_price' => 15.00,
            'selling_price' => 25.00,
            'supplier_id' => $supplier->id,
            'stock' => 50,
        ]);

        $product2 = Product::create([
            'name' => 'Screwdriver Set',
            'sku' => 'SCR001',
            'cost_price' => 20.00,
            'selling_price' => 35.00,
            'supplier_id' => $supplier->id,
            'stock' => 30,
        ]);

        // Create another supplier
        $supplier2 = Supplier::create([
            'name' => 'Safety Gear Co.',
            'email' => 'contact@safetygear.com',
            'phone' => '0987654321',
            'address' => 'Test Address 2',
            'contact_person' => 'Jane Doe',
            'payment_terms' => 'Net 30',
            'product_categories' => ['Safety Equipment'],
            'products_sold' => ['Safety Glasses', 'Hard Hat'],
            'lead_time_days' => 5,
        ]);

        // Create a product for the second supplier
        $product3 = Product::create([
            'name' => 'Safety Glasses',
            'sku' => 'SAF001',
            'cost_price' => 10.00,
            'selling_price' => 18.00,
            'supplier_id' => $supplier2->id,
            'stock' => 100,
        ]);

        // Test the inventory data endpoint
        $response = $this->withoutMiddleware()->get('/admin/inventory/data');

        // Verify response
        $response->assertStatus(200);
        
        $data = $response->json();
        
        // Verify we have the correct number of products and suppliers
        $this->assertCount(3, $data['products']);
        $this->assertCount(2, $data['suppliers']);

        // Verify products have supplier_id
        $toolMastersProducts = collect($data['products'])->filter(function($product) use ($supplier) {
            return $product['supplier_id'] == $supplier->id;
        });
        
        $safetyGearProducts = collect($data['products'])->filter(function($product) use ($supplier2) {
            return $product['supplier_id'] == $supplier2->id;
        });

        // Verify filtering works correctly
        $this->assertCount(2, $toolMastersProducts);
        $this->assertCount(1, $safetyGearProducts);

        // Verify specific products
        $this->assertTrue($toolMastersProducts->contains('name', 'Hammer'));
        $this->assertTrue($toolMastersProducts->contains('name', 'Screwdriver Set'));
        $this->assertTrue($safetyGearProducts->contains('name', 'Safety Glasses'));
    }
} 