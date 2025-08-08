<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Supplier extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
        'contact_person',
        'lead_time_days',
        'payment_terms',
        'product_categories',
        'products_sold',
        'on_time_delivery_rate',
        'defect_rate',
        'pricing_history',
        'status',
    ];

    protected $casts = [
        'product_categories' => 'array',
        'products_sold' => 'array',
        'pricing_history' => 'array',
        'on_time_delivery_rate' => 'decimal:2',
        'defect_rate' => 'decimal:2',
    ];

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
