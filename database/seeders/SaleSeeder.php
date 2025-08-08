<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;

class SaleSeeder extends Seeder
{
    public function run()
    {
        // Get some products and users for creating sales
        $products = Product::all();
        $users = User::all();

        if ($products->isEmpty() || $users->isEmpty()) {
            $this->command->info('No products or users found. Please run ProductSeeder and UserSeeder first.');
            return;
        }

        // Create sales for the last 30 days
        for ($i = 30; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            
            // Create 1-5 sales per day
            $salesCount = rand(1, 5);
            
            for ($j = 0; $j < $salesCount; $j++) {
                $sale = Sale::create([
                    'user_id' => $users->random()->id,
                    'total' => 0, // Will be calculated after adding items
                    'status' => 'completed',
                    'created_at' => $date->copy()->addHours(rand(8, 18))->addMinutes(rand(0, 59)),
                    'updated_at' => $date->copy()->addHours(rand(8, 18))->addMinutes(rand(0, 59)),
                ]);

                // Add 1-4 items to each sale
                $itemsCount = rand(1, 4);
                $saleTotal = 0;
                
                for ($k = 0; $k < $itemsCount; $k++) {
                    $product = $products->random();
                    $quantity = rand(1, 3);
                    $price = $product->selling_price;
                    $overridePrice = rand(0, 10) === 0 ? $price * 0.9 : null; // 10% chance of override
                    $itemTotal = ($overridePrice ?? $price) * $quantity;
                    $saleTotal += $itemTotal;

                    SaleItem::create([
                        'sale_id' => $sale->id,
                        'product_id' => $product->id,
                        'quantity' => $quantity,
                        'price' => $price,
                        'override_price' => $overridePrice,
                        'total' => $itemTotal,
                    ]);
                }

                // Update sale total
                $sale->update(['total' => $saleTotal]);
            }
        }

        $this->command->info('Sample sales created successfully!');
    }
} 