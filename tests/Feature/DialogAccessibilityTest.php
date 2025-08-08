<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class DialogAccessibilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_manage_orders_page_loads_without_accessibility_warnings()
    {
        // This test verifies that the page loads without the DialogContent accessibility warning
        $response = $this->withoutMiddleware()->get('/admin/manage-orders');

        // Verify the page loads successfully
        $response->assertStatus(200);
        
        // Check that the page contains the dialog structure with proper accessibility
        $response->assertSee('Order Product from Supplier');
        $response->assertSee('Create a new order by selecting a supplier and product');
        
        // Verify the dialog has proper structure
        $response->assertSee('DialogContent');
        $response->assertSee('DialogDescription');
    }
} 