import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, Package, X, Plus, Trash2, LayoutGrid, Table2, Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Manage Orders', href: '/admin/manage-orders' },
];

interface Supplier {
  id: number;
  name: string;
}

interface Order {
  id: number;
  order_number: string;
  supplier_id: number;
  product_id?: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  order_date: string;
  expected_delivery_date: string;
  actual_delivery_date?: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'arrived' | 'delayed' | 'canceled';
  notes?: string;
  supplier?: Supplier;
  product?: Product;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  supplier_id: number;
}

export default function ManageOrders() {
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'arrived' | 'canceled' | 'delayed'>('all');
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orderItems, setOrderItems] = useState<Array<{
    product_id: string;
    quantity: string;
    unit_price: string;
  }>>([{ product_id: '', quantity: '', unit_price: '' }]);
  const [orderData, setOrderData] = useState({
    supplier_id: '',
    expected_delivery_date: '',
    notes: '',
  });
  const [orderProcessing, setOrderProcessing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  const orderForm = useForm({
    order_id: 0,
    status: 'pending' as Order['status'],
    notes: '',
  });

  useEffect(() => {
    fetchOrders();
    fetch('/admin/suppliers/list').then(res => res.json()).then(setSuppliers);
    fetch('/admin/inventory/data').then(res => res.json()).then(data => setProducts(data.products));
  }, []);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch('/admin/orders/all');
      const data = await res.json();
      setAllOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'arrived':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'delayed':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'canceled':
        return <X className="h-4 w-4 text-red-600" />;
      case 'shipped':
        return <Package className="h-4 w-4 text-blue-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'arrived':
        return 'bg-green-100 text-green-800';
      case 'delayed':
        return 'bg-yellow-100 text-yellow-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: Order['status'], notes?: string) => {
    // Prevent duplicate calls
    if (updatingOrderId === orderId) {
      return;
    }
    
    setUpdatingOrderId(orderId);
    
    try {
      // Store order data before making the request
      const order = allOrders.find(o => o.id === orderId);
      const orderProductId = order?.product_id;
      const orderProductName = order?.product_name;
      const orderQuantity = order?.quantity;
      
      if (status === 'arrived') {
        const result = await Swal.fire({
          title: 'Mark as Arrived?',
          html: `
            <p>This will update the product stock in inventory.</p>
            <p><strong>Product:</strong> ${order?.product_name}</p>
            <p><strong>Quantity:</strong> ${order?.quantity} units</p>
            <p><strong>Current Stock:</strong> Will be increased by ${order?.quantity} units</p>
          `,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Yes, mark as arrived',
          cancelButtonText: 'Cancel',
          allowOutsideClick: false,
          allowEscapeKey: false,
        });
        if (!result.isConfirmed) {
          setUpdatingOrderId(null);
          return;
        }
      }
      
      // Get CSRF token
      const csrfMetaTag = document.querySelector('meta[name="csrf-token"]');
      let csrfToken = csrfMetaTag?.getAttribute('content') || '';
      
      if (!csrfToken) {
        const xsrfCookie = document.cookie
          .split('; ')
          .find(row => row.startsWith('XSRF-TOKEN='));
        if (xsrfCookie) {
          csrfToken = decodeURIComponent(xsrfCookie.split('=')[1]);
        }
      }
      
      if (!csrfToken) {
        await Swal.fire({
          title: 'Error',
          text: 'CSRF token not found. Please refresh the page and try again.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        setUpdatingOrderId(null);
        return;
      }
      
      // Use fetch instead of Inertia form to prevent duplicate submissions
      const res = await fetch('/admin/orders/update-status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'X-Requested-With': 'XMLHttpRequest',
          'Accept': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          order_id: orderId,
          status: status,
          notes: notes || '',
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        await Swal.fire({
          title: 'Error',
          text: errorData.message || 'Failed to update order status.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        setUpdatingOrderId(null);
        return;
      }
      
      // Wait a bit to ensure server has processed the update before fetching
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Fetch fresh orders data
      await fetchOrders();
      
      // Reset updating state after fetch completes
      setUpdatingOrderId(null);
      
      if (status === 'arrived' && orderProductId && orderProductName && orderQuantity) {
        // Get the updated product information to show current stock
        try {
          const inventoryRes = await fetch(`/admin/inventory/data`);
          const inventoryData = await inventoryRes.json();
          const updatedProduct = inventoryData.products.find((p: Product) => p.id === orderProductId);
          const newStock = updatedProduct ? updatedProduct.stock : 'Unknown';
          
          await Swal.fire({
            title: 'Success!',
            html: `
              <p>Order marked as arrived and inventory updated!</p>
              <p><strong>Product:</strong> ${orderProductName}</p>
              <p><strong>Stock Updated:</strong> +${orderQuantity} units</p>
              <p><strong>New Total Stock:</strong> ${newStock} units</p>
              <p>You can view the updated inventory in the Inventory Management page.</p>
            `,
            icon: 'success',
            showCancelButton: true,
            confirmButtonText: 'View Inventory',
            cancelButtonText: 'OK',
            allowOutsideClick: false,
            allowEscapeKey: false,
          }).then((result) => {
            if (result.isConfirmed) {
              window.location.href = '/admin/inventory-management';
            }
          });
        } catch (error) {
          // Fallback if API call fails
          await Swal.fire({
            title: 'Success!',
            html: `
              <p>Order marked as arrived and inventory updated!</p>
              <p><strong>Product:</strong> ${orderProductName}</p>
              <p><strong>Stock Updated:</strong> +${orderQuantity} units</p>
              <p>You can view the updated inventory in the Inventory Management page.</p>
            `,
            icon: 'success',
            showCancelButton: true,
            confirmButtonText: 'View Inventory',
            cancelButtonText: 'OK',
            allowOutsideClick: false,
            allowEscapeKey: false,
          }).then((result) => {
            if (result.isConfirmed) {
              window.location.href = '/admin/inventory-management';
            }
          });
        }
      } else if (status === 'arrived' && orderProductName) {
        // Fallback for orders without product_id
        await Swal.fire({
          title: 'Success!',
          html: `
            <p>Order marked as arrived!</p>
            <p><strong>Product:</strong> ${orderProductName}</p>
            <p>Note: No inventory update (no product linked)</p>
          `,
          icon: 'success',
          confirmButtonText: 'OK',
          allowOutsideClick: false,
          allowEscapeKey: false,
        });
      }
    } catch (error) {
      setUpdatingOrderId(null);
      console.error('Error updating order status:', error);
      await Swal.fire({
        title: 'Error',
        text: 'An unexpected error occurred while updating the order status.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
    }
  };

  // Filtered orders based on statusFilter and date range
  const filteredOrders = allOrders.filter(order => {
    // Status filter
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    // Date range filter
    let matchesDateRange = true;
    if (dateFrom || dateTo) {
      const orderDate = new Date(order.order_date);
      orderDate.setHours(0, 0, 0, 0); // Reset time to start of day for comparison
      
      if (dateFrom) {
        const fromDate = new Date(dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        if (orderDate < fromDate) {
          matchesDateRange = false;
        }
      }
      
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999); // Set to end of day for comparison
        if (orderDate > toDate) {
          matchesDateRange = false;
        }
      }
    }
    
    return matchesStatus && matchesDateRange;
  });

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manage Orders" />
      <div className="p-8 space-y-8">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Manage Orders</h1>

          {/* Filters Section */}
          <Card className="p-4 shadow-sm">
            <div className="space-y-4">
              {/* Status Filter */}
              <div>
                <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1 border rounded-md p-1 bg-white dark:bg-gray-800">
                      <Button
                        variant={viewMode === 'card' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('card')}
                        className="h-8"
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'table' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('table')}
                        className="h-8"
                      >
                        <Table2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button onClick={() => setShowOrderForm(true)} variant="outline" size="sm" className="shadow-sm">
                      New Order
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button 
                    variant={statusFilter === 'all' ? 'default' : 'outline'} 
                    onClick={() => setStatusFilter('all')}
                    size="sm"
                    className="shadow-sm"
                  >
                    All
                  </Button>
                  <Button 
                    variant={statusFilter === 'arrived' ? 'default' : 'outline'} 
                    onClick={() => setStatusFilter('arrived')}
                    size="sm"
                    className="shadow-sm"
                  >
                    Arrived
                  </Button>
                  <Button 
                    variant={statusFilter === 'canceled' ? 'default' : 'outline'} 
                    onClick={() => setStatusFilter('canceled')}
                    size="sm"
                    className="shadow-sm"
                  >
                    Canceled
                  </Button>
                  <Button 
                    variant={statusFilter === 'delayed' ? 'default' : 'outline'} 
                    onClick={() => setStatusFilter('delayed')}
                    size="sm"
                    className="shadow-sm"
                  >
                    Delayed
                  </Button>
                </div>
              </div>

              {/* Date Range Filter */}
              <div className="border-t pt-4">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Date Range
                </Label>
                <div className="flex gap-3 items-end flex-wrap">
                  <div className="flex-1 min-w-[160px]">
                    <Label htmlFor="date-from" className="text-xs text-gray-600 dark:text-gray-400 mb-1.5 block">
                      From Date
                    </Label>
                    <Input
                      id="date-from"
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="w-full shadow-sm"
                    />
                  </div>
                  <div className="flex-1 min-w-[160px]">
                    <Label htmlFor="date-to" className="text-xs text-gray-600 dark:text-gray-400 mb-1.5 block">
                      To Date
                    </Label>
                    <Input
                      id="date-to"
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="w-full shadow-sm"
                      min={dateFrom || undefined}
                    />
                  </div>
                  {(dateFrom || dateTo) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDateFrom('');
                        setDateTo('');
                      }}
                      className="h-9 shadow-sm"
                    >
                      Clear Dates
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
        {/* Order Product Modal */}
        <Dialog open={showOrderForm} onOpenChange={(open) => {
          setShowOrderForm(open);
          if (!open) {
            setOrderItems([{ product_id: '', quantity: '', unit_price: '' }]);
            setOrderData({ supplier_id: '', expected_delivery_date: '', notes: '' });
          }
        }}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto" onOpenAutoFocus={(e) => e.preventDefault()}>
            <DialogHeader>
              <DialogTitle>Create Bulk Order from Supplier</DialogTitle>
              <DialogDescription>
                Create an order with multiple products from a single supplier. Add multiple items to place a bulk order.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier-select">Supplier *</Label>
                  <select
                    id="supplier-select"
                    className="w-full border rounded p-2"
                    value={orderData.supplier_id}
                    onChange={e => {
                      setOrderData({ ...orderData, supplier_id: e.target.value });
                      // Reset all product selections when supplier changes
                      setOrderItems([{ product_id: '', quantity: '', unit_price: '' }]);
                    }}
                    required
                    aria-describedby="supplier-help"
                  >
                    <option value="">Select Supplier</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="delivery-date">Expected Delivery Date *</Label>
                  <Input id="delivery-date" type="date" value={orderData.expected_delivery_date} onChange={e => setOrderData({ ...orderData, expected_delivery_date: e.target.value })} required />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Order Items *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setOrderItems([...orderItems, { product_id: '', quantity: '', unit_price: '' }])}
                    disabled={!orderData.supplier_id}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                <div className="space-y-3 border rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                  {orderItems.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end p-3 bg-white dark:bg-gray-800 rounded border">
                      <div className="col-span-5">
                        <Label htmlFor={`product-${index}`} className="text-xs">Product</Label>
                        <select
                          id={`product-${index}`}
                          className="w-full border rounded p-2 text-sm"
                          value={item.product_id}
                          onChange={e => {
                            const updated = [...orderItems];
                            updated[index].product_id = e.target.value;
                            setOrderItems(updated);
                          }}
                          required
                          disabled={!orderData.supplier_id}
                        >
                          <option value="">Select Product</option>
                          {products.filter(p => !orderData.supplier_id || String(p.supplier_id) === orderData.supplier_id).map(p => (
                            <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor={`quantity-${index}`} className="text-xs">Quantity</Label>
                        <Input
                          id={`quantity-${index}`}
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={e => {
                            const updated = [...orderItems];
                            updated[index].quantity = e.target.value;
                            setOrderItems(updated);
                          }}
                          required
                          className="text-sm"
                        />
                      </div>
                      <div className="col-span-3">
                        <Label htmlFor={`unit-price-${index}`} className="text-xs">Unit Price</Label>
                        <Input
                          id={`unit-price-${index}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={e => {
                            const updated = [...orderItems];
                            updated[index].unit_price = e.target.value;
                            setOrderItems(updated);
                          }}
                          required
                          className="text-sm"
                        />
                      </div>
                      <div className="col-span-1">
                        <Label className="text-xs block opacity-0">Total</Label>
                        <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                          ₱{(parseFloat(item.quantity) * parseFloat(item.unit_price) || 0).toFixed(2)}
                        </div>
                      </div>
                      <div className="col-span-1">
                        {orderItems.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const updated = orderItems.filter((_, i) => i !== index);
                              setOrderItems(updated);
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {orderData.supplier_id && products.filter(p => String(p.supplier_id) === orderData.supplier_id).length === 0 && (
                  <div className="text-sm text-amber-600 mt-2 bg-amber-50 p-2 rounded" role="alert">
                    <strong>No products found for this supplier.</strong><br />
                    Please ensure products are assigned to this supplier in the Inventory Management page.
                  </div>
                )}
                <div className="mt-2 text-right">
                  <span className="text-sm font-semibold">
                    Total Amount: ₱{orderItems.reduce((sum, item) => {
                      return sum + (parseFloat(item.quantity) * parseFloat(item.unit_price) || 0);
                    }, 0).toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input id="notes" value={orderData.notes} onChange={e => setOrderData({ ...orderData, notes: e.target.value })} placeholder="Optional notes for this order..." />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowOrderForm(false)} aria-label="Cancel order creation">
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  disabled={orderProcessing} 
                  onClick={async () => {
                    // Validate that at least one item is filled
                    const validItems = orderItems.filter(item => 
                      item.product_id && item.quantity && item.unit_price && 
                      parseFloat(item.quantity) > 0 && parseFloat(item.unit_price) >= 0
                    );
                    
                    if (validItems.length === 0) {
                      await Swal.fire({
                        title: 'Validation Error',
                        text: 'Please add at least one valid order item.',
                        icon: 'error',
                        confirmButtonText: 'OK',
                        allowOutsideClick: true,
                        allowEscapeKey: true,
                      });
                      return;
                    }
                    
                    setOrderProcessing(true);
                    
                    try {
                      // Get CSRF token from meta tag
                      const csrfMetaTag = document.querySelector('meta[name="csrf-token"]');
                      let csrfToken = csrfMetaTag?.getAttribute('content') || '';
                      
                      // If meta tag doesn't have token, try to get from cookie
                      if (!csrfToken) {
                        const xsrfCookie = document.cookie
                          .split('; ')
                          .find(row => row.startsWith('XSRF-TOKEN='));
                        if (xsrfCookie) {
                          csrfToken = decodeURIComponent(xsrfCookie.split('=')[1]);
                        }
                      }
                      
                      if (!csrfToken) {
                        await Swal.fire({
                          title: 'Error',
                          text: 'CSRF token not found. Please refresh the page and try again.',
                          icon: 'error',
                          confirmButtonText: 'OK',
                          allowOutsideClick: true,
                          allowEscapeKey: true,
                        });
                        setOrderProcessing(false);
                        return;
                      }
                      
                      // Prepare bulk order payload
                      const bulkOrderPayload = {
                        supplier_id: orderData.supplier_id,
                        expected_delivery_date: orderData.expected_delivery_date,
                        notes: orderData.notes,
                        items: validItems.map(item => {
                          const selectedProduct = products.find(p => String(p.id) === item.product_id);
                          return {
                            product_id: item.product_id,
                            product_name: selectedProduct?.name || '',
                            quantity: item.quantity,
                            unit_price: item.unit_price,
                          };
                        }),
                      };
                      
                      const res = await fetch('/admin/orders/bulk', {
                        method: 'POST',
                        headers: { 
                          'Content-Type': 'application/json',
                          'X-CSRF-TOKEN': csrfToken,
                          'X-Requested-With': 'XMLHttpRequest',
                          'Accept': 'application/json',
                        },
                        credentials: 'same-origin',
                        body: JSON.stringify(bulkOrderPayload),
                      });
                      
                      if (res.ok) {
                        const result = await res.json();
                        setShowOrderForm(false);
                        setOrderItems([{ product_id: '', quantity: '', unit_price: '' }]);
                        setOrderData({ supplier_id: '', expected_delivery_date: '', notes: '' });
                        await Swal.fire({
                          title: 'Success',
                          html: `Bulk order placed successfully!<br/>Created ${result.orders?.length || validItems.length} order(s).`,
                          icon: 'success',
                          confirmButtonText: 'OK',
                          allowOutsideClick: true,
                          allowEscapeKey: true,
                        });
                        fetchOrders();
                      } else {
                        const errorData = await res.json().catch(() => ({}));
                        await Swal.fire({
                          title: 'Error',
                          text: errorData.message || 'Failed to place bulk order.',
                          icon: 'error',
                          confirmButtonText: 'OK',
                          allowOutsideClick: true,
                          allowEscapeKey: true,
                        });
                      }
                    } catch (error) {
                      console.error('Error creating bulk order:', error);
                      await Swal.fire({
                        title: 'Error',
                        text: 'An unexpected error occurred.',
                        icon: 'error',
                        confirmButtonText: 'OK',
                        allowOutsideClick: true,
                        allowEscapeKey: true,
                      });
                    } finally {
                      setOrderProcessing(false);
                    }
                  }}
                  aria-label={orderProcessing ? 'Processing order...' : 'Create order'}
                >
                  {orderProcessing ? 'Creating Orders...' : `Create Order${orderItems.filter(i => i.product_id).length > 1 ? 's' : ''}`}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        {loadingOrders ? (
          <div className="text-center py-8 text-gray-500">Loading orders...</div>
        ) : filteredOrders.length > 0 ? (
          viewMode === 'card' ? (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
              <Card key={order.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusIcon(order.status)}
                      <span className="font-medium">Order #{order.order_number}</span>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                      {order.product_id && (
                        <Badge className="bg-blue-100 text-blue-800 text-xs">
                          📦 Inventory Update
                        </Badge>
                      )}
                      <span className="ml-2 text-xs text-gray-500">Supplier: {order.supplier?.name}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Product:</span>
                        <div className="font-medium">{order.product_name}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Quantity:</span>
                        <div className="font-medium">{order.quantity}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Amount:</span>
                        <div className="font-medium">₱{Number(order.total_amount).toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Expected Delivery:</span>
                        <div className="font-medium">{new Date(order.expected_delivery_date).toLocaleDateString()}</div>
                      </div>
                    </div>
                    {order.actual_delivery_date && (
                      <div className="mt-2 text-sm">
                        <span className="text-gray-600">Actual Delivery:</span>
                        <span className="font-medium ml-2">{new Date(order.actual_delivery_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {order.notes && (
                      <div className="mt-2 text-sm">
                        <span className="text-gray-600">Notes:</span>
                        <div className="text-gray-800">{order.notes}</div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    {order.status !== 'arrived' && order.status !== 'canceled' && (
                      <>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleUpdateOrderStatus(order.id, 'arrived');
                          }}
                          disabled={updatingOrderId === order.id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {updatingOrderId === order.id ? 'Processing...' : 'Mark as Arrived'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateOrderStatus(order.id, 'delayed')}
                          className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                        >
                          Mark as Delayed
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateOrderStatus(order.id, 'canceled')}
                          className="border-red-500 text-red-600 hover:bg-red-50"
                        >
                          Cancel Order
                        </Button>
                      </>
                    )}
                    {order.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateOrderStatus(order.id, 'shipped')}
                        className="border-blue-500 text-blue-600 hover:bg-blue-50"
                      >
                        Mark as Shipped
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
              ))}
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Order #</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Supplier</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Expected Delivery</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actual Delivery</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(order.status)}
                            <span className="font-medium text-sm">{order.order_number}</span>
                            {order.product_id && (
                              <Badge className="bg-blue-100 text-blue-800 text-xs">📦</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {order.supplier?.name || 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium">
                          {order.product_name}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          {order.quantity}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                          ₱{Number(order.total_amount).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {new Date(order.expected_delivery_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {order.actual_delivery_date ? new Date(order.actual_delivery_date).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {order.status !== 'arrived' && order.status !== 'canceled' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleUpdateOrderStatus(order.id, 'arrived');
                                  }}
                                  disabled={updatingOrderId === order.id}
                                  className="bg-green-600 hover:bg-green-700 text-xs"
                                >
                                  {updatingOrderId === order.id ? 'Processing...' : 'Arrived'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'delayed')}
                                  className="border-yellow-500 text-yellow-600 hover:bg-yellow-50 text-xs"
                                >
                                  Delayed
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleUpdateOrderStatus(order.id, 'canceled')}
                                  className="border-red-500 text-red-600 hover:bg-red-50 text-xs"
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                            {order.status === 'pending' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUpdateOrderStatus(order.id, 'shipped')}
                                className="border-blue-500 text-blue-600 hover:bg-blue-50 text-xs"
                              >
                                Shipped
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No orders found.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
} 