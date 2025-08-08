import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar, Package, Clock, X, CheckCircle, AlertCircle } from 'lucide-react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Supplier Management', href: '/admin/supplier-management' },
];

interface Order {
  id: number;
  order_number: string;
  supplier_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  order_date: string;
  expected_delivery_date: string;
  actual_delivery_date?: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'arrived' | 'delayed' | 'canceled';
  notes?: string;
}

interface Supplier {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  contact_person: string;
  lead_time_days: number;
  payment_terms: string;
  product_categories: string[];
  products_sold: string[];
  on_time_delivery_rate: number;
  defect_rate: number;
  pricing_history: any[];
  status: 'active' | 'inactive';
  orders?: Order[];
}

interface SupplierManagementProps {
  suppliers: Supplier[];
}

export default function SupplierManagement({ suppliers }: SupplierManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [newProduct, setNewProduct] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [showOrdersDialog, setShowOrdersDialog] = useState(false);

  const { data, setData, post, put, processing, errors, reset } = useForm({
    name: '',
    email: '',
    phone: '',
    address: '',
    contact_person: '',
    lead_time_days: '',
    payment_terms: '',
    product_categories: [] as string[],
    products_sold: [] as string[],
    status: 'active' as 'active' | 'inactive',
  });

  const orderForm = useForm({
    order_id: 0,
    status: 'pending' as Order['status'],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingSupplier) {
      put(route('admin.suppliers.update', editingSupplier.id), {
        onSuccess: () => {
          reset();
          setEditingSupplier(null);
          setShowForm(false);
        },
      });
    } else {
      post(route('admin.suppliers.store'), {
        onSuccess: () => {
          reset();
          setShowForm(false);
        },
      });
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      contact_person: supplier.contact_person,
      lead_time_days: supplier.lead_time_days.toString(),
      payment_terms: supplier.payment_terms,
      product_categories: supplier.product_categories,
      products_sold: supplier.products_sold,
      status: supplier.status,
    });
    setShowForm(true);
  };

  const handleViewOrders = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setShowOrdersDialog(true);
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

  const addCategory = () => {
    if (newCategory.trim()) {
      setData('product_categories', [...data.product_categories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const addProduct = () => {
    if (newProduct.trim()) {
      setData('products_sold', [...data.products_sold, newProduct.trim()]);
      setNewProduct('');
    }
  };

  const removeCategory = (index: number) => {
    setData('product_categories', data.product_categories.filter((_, i) => i !== index));
  };

  const removeProduct = (index: number) => {
    setData('products_sold', data.products_sold.filter((_, i) => i !== index));
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Supplier Management" />
      <div className="p-8 space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Supplier Management</h1>
          <div className="flex gap-2">
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add New Supplier'}
            </Button>
          </div>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>{editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Supplier Name</Label>
                    <Input
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                    />
                    {errors.name && (
                      <div className="text-red-500 text-xs mt-1">{errors.name}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                    />
                    {errors.email && (
                      <div className="text-red-500 text-xs mt-1">{errors.email}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={data.phone}
                      onChange={(e) => setData('phone', e.target.value)}
                    />
                    {errors.phone && (
                      <div className="text-red-500 text-xs mt-1">{errors.phone}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="contact_person">Contact Person</Label>
                    <Input
                      id="contact_person"
                      value={data.contact_person}
                      onChange={(e) => setData('contact_person', e.target.value)}
                    />
                    {errors.contact_person && (
                      <div className="text-red-500 text-xs mt-1">{errors.contact_person}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lead_time_days">Lead Time (Days)</Label>
                    <Input
                      id="lead_time_days"
                      type="number"
                      value={data.lead_time_days}
                      onChange={(e) => setData('lead_time_days', e.target.value)}
                    />
                    {errors.lead_time_days && (
                      <div className="text-red-500 text-xs mt-1">{errors.lead_time_days}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="payment_terms">Payment Terms</Label>
                    <Input
                      id="payment_terms"
                      value={data.payment_terms}
                      onChange={(e) => setData('payment_terms', e.target.value)}
                    />
                    {errors.payment_terms && (
                      <div className="text-red-500 text-xs mt-1">{errors.payment_terms}</div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={data.status} onValueChange={(value: 'active' | 'inactive') => setData('status', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <textarea
                    id="address"
                    className="block w-full rounded border border-gray-300 p-2 text-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    value={data.address}
                    onChange={(e) => setData('address', e.target.value)}
                    rows={3}
                  />
                  {errors.address && (
                    <div className="text-red-500 text-xs mt-1">{errors.address}</div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Product Categories</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Add category"
                      />
                      <Button type="button" onClick={addCategory} variant="outline">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.product_categories.map((category, index) => (
                        <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeCategory(index)}>
                          {category} ×
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Products Sold</Label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        value={newProduct}
                        onChange={(e) => setNewProduct(e.target.value)}
                        placeholder="Add product"
                      />
                      <Button type="button" onClick={addProduct} variant="outline">Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.products_sold.map((product, index) => (
                        <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeProduct(index)}>
                          {product} ×
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={processing}>
                    {editingSupplier ? 'Update Supplier' : 'Create Supplier'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => {
                    reset();
                    setEditingSupplier(null);
                    setShowForm(false);
                  }}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {suppliers.map((supplier) => (
            <Card key={supplier.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {supplier.name}
                      <Badge variant={supplier.status === 'active' ? 'default' : 'secondary'}>
                        {supplier.status}
                      </Badge>
                    </CardTitle>
                    <p className="text-sm text-gray-600">{supplier.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleViewOrders(supplier)}>
                      View Orders
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleEdit(supplier)}>
                      Edit
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Contact:</span> {supplier.contact_person}
                  </div>
                  <div>
                    <span className="font-medium">Phone:</span> {supplier.phone}
                  </div>
                  <div>
                    <span className="font-medium">Lead Time:</span> {supplier.lead_time_days} days
                  </div>
                  <div>
                    <span className="font-medium">Payment Terms:</span> {supplier.payment_terms}
                  </div>
                </div>

                <div>
                  <span className="font-medium text-sm">Performance Metrics:</span>
                  <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                    <div>
                      <span className="text-gray-600">On-time Delivery:</span>
                      <span className={`ml-2 font-medium ${supplier.on_time_delivery_rate >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                        {supplier.on_time_delivery_rate}%
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Defect Rate:</span>
                      <span className={`ml-2 font-medium ${supplier.defect_rate <= 5 ? 'text-green-600' : 'text-red-600'}`}>
                        {supplier.defect_rate}%
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="font-medium text-sm">Product Categories:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {supplier.product_categories.map((category, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {category}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-medium text-sm">Products Sold:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {supplier.products_sold.slice(0, 3).map((product, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {product}
                      </Badge>
                    ))}
                    {supplier.products_sold.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{supplier.products_sold.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {suppliers.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No suppliers found. Add your first supplier to get started.</p>
            </CardContent>
          </Card>
        )}

        {/* Orders Dialog */}
        <Dialog open={showOrdersDialog} onOpenChange={setShowOrdersDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Orders for {selectedSupplier?.name}
              </DialogTitle>
            </DialogHeader>
            
            {selectedSupplier && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Total Orders: {selectedSupplier.orders?.length || 0}
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline">
                      Pending: {selectedSupplier.orders?.filter(o => o.status === 'pending').length || 0}
                    </Badge>
                    <Badge variant="outline">
                      Shipped: {selectedSupplier.orders?.filter(o => o.status === 'shipped').length || 0}
                    </Badge>
                    <Badge variant="outline">
                      Arrived: {selectedSupplier.orders?.filter(o => o.status === 'arrived').length || 0}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {selectedSupplier.orders && selectedSupplier.orders.length > 0 ? (
                    selectedSupplier.orders.map((order) => (
                      <Card key={order.id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusIcon(order.status)}
                              <span className="font-medium">Order #{order.order_number}</span>
                              <Badge className={getStatusColor(order.status)}>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </Badge>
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
                                <div className="font-medium">₱{order.total_amount.toLocaleString()}</div>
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
                                  onClick={() => handleUpdateOrderStatus(order.id, 'arrived')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Mark as Arrived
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
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No orders found for this supplier.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
