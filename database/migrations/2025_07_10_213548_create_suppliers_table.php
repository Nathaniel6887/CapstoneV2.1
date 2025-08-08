<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone');
            $table->text('address');
            $table->string('contact_person');
            $table->integer('lead_time_days');
            $table->string('payment_terms');
            $table->json('product_categories');
            $table->json('products_sold');
            $table->decimal('on_time_delivery_rate', 5, 2)->default(0);
            $table->decimal('defect_rate', 5, 2)->default(0);
            $table->json('pricing_history')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('suppliers');
    }
};
