import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { LayoutGrid, Table2 } from 'lucide-react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'Inventory View', href: '/user/inventory' },
];

interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  cost_price: number;
  selling_price: number;
  stock: number;
  supplier?: {
    name: string;
  };
}

export default function InventoryView() {
  // Automatically follow system appearance
  useAppearance();
  const { auth } = usePage().props as any;
  const userRole = auth?.user?.role || 'user';
  const userJob: string = (auth?.user?.job || '').toString();
  const isBookKeeper =
    userJob.toLowerCase().replace(/\s|-/g, '_') === 'book_keeper' ||
    userRole === 'book_keeper';
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editProductId, setEditProductId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [form, setForm] = useState({
    name: '',
    sku: '',
    cost_price: '',
    selling_price: '',
    stock: '',
  });

  useEffect(() => {
    axios.get('/user/products/list').then(response => {
      setProducts(response.data || []);
      setLoading(false);
    });
  }, []);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStockStatus = (stock: number) => {
    if (stock <= 0) return { status: 'Out of Stock', color: 'text-red-600 bg-red-50' };
    if (stock <= 5) return { status: 'Low Stock', color: 'text-yellow-600 bg-yellow-50' };
    return { status: 'In Stock', color: 'text-green-600 bg-green-50' };
  };

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Inventory View" />
        <div className="p-2 sm:p-4 lg:p-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
          <div className="flex items-center justify-center py-8 sm:py-12">
            <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-300 text-sm sm:text-base">Loading inventory...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Inventory View" />
      <div className="p-2 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Inventory View</h1>
          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-300">
            Total Products: {products.length}
          </div>
        </div>

        {/* Search */}
        <div className="flex justify-between items-end gap-4">
          <div className="max-w-md flex-1">
            <Input
              placeholder="Search products by name or SKU..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="text-sm sm:text-base"
            />
          </div>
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
        </div>

        {viewMode === 'card' ? (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {filteredProducts.map(product => {
              const stockStatus = getStockStatus(product.stock);
              return (
                <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-2 sm:mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base sm:text-lg text-gray-800 dark:text-white truncate">{product.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300">SKU: {product.sku}</p>
                      <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500">Barcode: {product.barcode || 'N/A'}</p>
                    </div>
                    {isBookKeeper && (
                      <div className="ml-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditProductId(product.id);
                            setForm({
                              name: product.name,
                              sku: product.sku,
                              cost_price: String(product.cost_price ?? ''),
                              selling_price: String(product.selling_price ?? ''),
                              stock: String(product.stock ?? ''),
                            });
                            setEditOpen(true);
                          }}
                        >
                          Update
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 sm:space-y-2 mb-3 sm:mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm">Cost Price:</span>
                      <span className="font-medium text-xs sm:text-sm">₱{product.cost_price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm">Selling Price:</span>
                      <span className="font-medium text-green-600 text-xs sm:text-sm">₱{product.selling_price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm">Stock:</span>
                      <span className="font-medium text-xs sm:text-sm">{product.stock}</span>
                    </div>
                    {product.supplier && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm">Supplier:</span>
                        <span className="font-medium text-blue-600 dark:text-blue-400 text-xs sm:text-sm truncate">{product.supplier.name}</span>
                      </div>
                    )}
                  </div>

                  <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color} dark:bg-opacity-30`}>
                    {stockStatus.status}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Products Table */
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/60">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Product Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">SKU</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Barcode</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Cost Price</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Selling Price</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Stock</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Status</th>
                    {isBookKeeper && (
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredProducts.map(product => {
                    const stockStatus = getStockStatus(product.stock);
                    return (
                      <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-4 py-3 text-gray-900 dark:text-gray-100">{product.name}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{product.sku}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{product.barcode || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₱{product.cost_price}</td>
                        <td className="px-4 py-3 text-green-600 dark:text-green-400 font-medium">₱{product.selling_price}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{product.stock}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color} dark:bg-opacity-30`}>
                            {stockStatus.status}
                          </span>
                        </td>
                        {isBookKeeper && (
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditProductId(product.id);
                                setForm({
                                  name: product.name,
                                  sku: product.sku,
                                  cost_price: String(product.cost_price ?? ''),
                                  selling_price: String(product.selling_price ?? ''),
                                  stock: String(product.stock ?? ''),
                                });
                                setEditOpen(true);
                              }}
                            >
                              Update
                            </Button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={isBookKeeper ? 8 : 7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        No products found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Update Dialog (Book Keeper only) */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Update Product</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label htmlFor="name" className="text-xs sm:text-sm">Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="sku" className="text-xs sm:text-sm">SKU</Label>
                <Input
                  id="sku"
                  value={form.sku}
                  onChange={e => setForm(prev => ({ ...prev, sku: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="cost_price" className="text-xs sm:text-sm">Cost Price</Label>
                <Input
                  id="cost_price"
                  type="number"
                  min="0"
                  value={form.cost_price}
                  onChange={e => setForm(prev => ({ ...prev, cost_price: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="selling_price" className="text-xs sm:text-sm">Selling Price</Label>
                <Input
                  id="selling_price"
                  type="number"
                  min="0"
                  value={form.selling_price}
                  onChange={e => setForm(prev => ({ ...prev, selling_price: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="stock" className="text-xs sm:text-sm">Stock</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={e => setForm(prev => ({ ...prev, stock: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setEditOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (!isBookKeeper || editProductId === null) {
                    setEditOpen(false);
                    return;
                  }
                  const name = form.name.trim();
                  const sku = form.sku.trim();
                  const cost_price = Number(form.cost_price);
                  const selling_price = Number(form.selling_price);
                  const stock = Number(form.stock);
                  if (!name || !sku || isNaN(cost_price) || isNaN(selling_price) || isNaN(stock) || cost_price < 0 || selling_price < 0 || stock < 0 || !Number.isInteger(stock)) {
                    alert('Please provide valid product details.');
                    return;
                  }
                  setSaving(true);
                  try {
                    const payload = { name, sku, cost_price, selling_price, stock };
                    await axios.put(`/user/products/${editProductId}`, payload);
                    setProducts(prev => prev.map(p => p.id === editProductId ? { ...p, ...payload } as any : p));
                    setEditOpen(false);
                  } catch (e) {
                    alert('Failed to update product.');
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
} 