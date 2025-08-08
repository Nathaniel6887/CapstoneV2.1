<?php

namespace Database\Seeders;

use App\Models\Supplier;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Supplier::create([
            'name' => 'ToolMasters Inc.',
            'email' => 'contact@toolmasters.com',
            'phone' => '+1-555-0123',
            'address' => '123 Hardware Street, Industrial District, Metro City',
            'contact_person' => 'John Smith',
            'lead_time_days' => 7,
            'payment_terms' => 'Net 30',
            'product_categories' => ['Hand Tools', 'Power Tools', 'Safety Equipment'],
            'products_sold' => ['Hammer', 'Screwdriver Set', 'Electric Drill', 'Safety Gloves'],
            'on_time_delivery_rate' => 95.5,
            'defect_rate' => 2.1,
            'pricing_history' => [
                ['date' => '2024-01-15', 'product' => 'Hammer', 'price' => 25.99],
                ['date' => '2024-02-01', 'product' => 'Electric Drill', 'price' => 89.99],
            ],
            'status' => 'active',
        ]);

        Supplier::create([
            'name' => 'BuildPro Supplies',
            'email' => 'sales@buildpro.com',
            'phone' => '+1-555-0456',
            'address' => '456 Construction Ave, Building Zone, Downtown',
            'contact_person' => 'Maria Garcia',
            'lead_time_days' => 14,
            'payment_terms' => 'Net 45',
            'product_categories' => ['Construction Materials', 'Fasteners', 'Adhesives'],
            'products_sold' => ['Nails', 'Screws', 'Wood Glue', 'Concrete Mix'],
            'on_time_delivery_rate' => 88.2,
            'defect_rate' => 4.5,
            'pricing_history' => [
                ['date' => '2024-01-20', 'product' => 'Nails', 'price' => 12.99],
                ['date' => '2024-02-05', 'product' => 'Concrete Mix', 'price' => 34.99],
            ],
            'status' => 'active',
        ]);

        Supplier::create([
            'name' => 'Fasteners Co.',
            'email' => 'info@fastenersco.com',
            'phone' => '+1-555-0789',
            'address' => '789 Bolt Road, Manufacturing District, Industrial City',
            'contact_person' => 'David Wilson',
            'lead_time_days' => 5,
            'payment_terms' => 'Net 15',
            'product_categories' => ['Fasteners', 'Hardware', 'Plumbing'],
            'products_sold' => ['Bolts', 'Nuts', 'Washers', 'Pipe Fittings'],
            'on_time_delivery_rate' => 92.8,
            'defect_rate' => 1.8,
            'pricing_history' => [
                ['date' => '2024-01-25', 'product' => 'Bolts', 'price' => 8.99],
                ['date' => '2024-02-10', 'product' => 'Pipe Fittings', 'price' => 15.99],
            ],
            'status' => 'active',
        ]);
    }
}
