<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Supplier;

class ProductSeeder extends Seeder
{
    public function run()
    {
        // Get a supplier to assign to products
        $supplier = Supplier::first();
        
        $products = [
            [
                'name' => 'Hammer',
                'sku' => 'HAM001',
                'barcode' => '1234567890123',
                'cost_price' => 150.00,
                'selling_price' => 250.00,
                'supplier_id' => $supplier ? $supplier->id : null,
                'stock' => 3,
            ],
            [
                'name' => 'Screwdriver Set',
                'sku' => 'SCR002',
                'barcode' => '1234567890124',
                'cost_price' => 200.00,
                'selling_price' => 350.00,
                'supplier_id' => $supplier ? $supplier->id : null,
                'stock' => 2,
            ],
            [
                'name' => 'Electric Drill',
                'sku' => 'DRI003',
                'barcode' => '1234567890125',
                'cost_price' => 1200.00,
                'selling_price' => 1800.00,
                'supplier_id' => $supplier ? $supplier->id : null,
                'stock' => 1,
            ],
            [
                'name' => 'Safety Gloves',
                'sku' => 'SAF004',
                'barcode' => '1234567890126',
                'cost_price' => 80.00,
                'selling_price' => 120.00,
                'supplier_id' => $supplier ? $supplier->id : null,
                'stock' => 5,
            ],
        ];

        foreach ($products as $productData) {
            Product::create($productData);
        }

        $this->command->info('Products created successfully!');
    }
} 