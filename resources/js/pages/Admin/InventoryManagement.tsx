import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import Barcode from 'react-barcode';
import { Table2, LayoutGrid, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Inventory Management', href: '/admin/inventory-management' },
];

interface Supplier {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  cost_price: string;
  selling_price: string;
  supplier_id: number | null;
  category: string | null;
  stock: number;
  supplier?: Supplier;
}

interface InventoryManagementProps {
  products: Product[];
  suppliers: Supplier[];
}

export default function InventoryManagement({ products = [], suppliers = [] }: InventoryManagementProps) {
  const [inventoryProducts, setInventoryProducts] = useState<Product[]>(products);
  const [inventorySuppliers, setInventorySuppliers] = useState<Supplier[]>(suppliers);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Automatically follow system appearance
  useAppearance();

  const { data, setData, post, put, processing, errors, reset } = useForm({
    name: '',
    sku: '',
    barcode: '',
    cost_price: '',
    selling_price: '',
    supplier_id: '',
    stock: '',
  });


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      put(route('admin.products.update', editingProduct.id), {
        onSuccess: () => {
          reset();
          setEditingProduct(null);
          setShowForm(false);
        },
      });
    } else {
      post(route('admin.products.store'), {
        onSuccess: () => {
          reset();
          setShowForm(false);
        },
      });
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setData({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode || '',
      cost_price: product.cost_price,
      selling_price: product.selling_price,
      supplier_id: product.supplier_id ? String(product.supplier_id) : '',
      stock: String(product.stock),
    });
    setShowForm(true);
  };


  // Fetch fresh data when component mounts
  useEffect(() => {
    fetchInventoryData();
  }, []);

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/admin/inventory/data');
      const data = await response.json();
      setInventoryProducts(data.products);
      setInventorySuppliers(data.suppliers);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    // Auto-select supplier if product name matches a supplier's products_sold
    if (data.name && !editingProduct) {
      const matchingSupplier = inventorySuppliers.find(supplier =>
        Array.isArray((supplier as any).products_sold) &&
        (supplier as any).products_sold.map((p: string) => p.toLowerCase()).includes(data.name.toLowerCase())
      );
      if (matchingSupplier) {
        setData('supplier_id', String(matchingSupplier.id));
      }
    }
    setShowForm(true);
    setEditingProduct(null);
  };

  // Filter products based on search term
  const filteredProducts = inventoryProducts.filter(product => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return product.name.toLowerCase().includes(search) ||
           product.sku.toLowerCase().includes(search) ||
           product.supplier?.name.toLowerCase().includes(search);
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Inventory Management" />
      <div className="p-8 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold dark:text-white">Inventory Management</h1>
          <div className="flex gap-2">
            <Button onClick={handleAddProduct} className="inline-flex items-center gap-2">
              {showForm ? (
                <>
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Cancel</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add New Product</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex justify-between items-end gap-4">
          <div className="max-w-md flex-1">
            <Label htmlFor="search">Search Products</Label>
            <Input 
              id="search" 
              type="text"
              placeholder="Search by name, SKU, or supplier..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="mt-1"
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

        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-gray-800 rounded shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" value={data.name} onChange={e => setData('name', e.target.value)} />
                {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
              </div>
              <div>
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" value={data.sku} onChange={e => setData('sku', e.target.value)} />
                {errors.sku && <div className="text-red-500 text-xs mt-1">{errors.sku}</div>}
              </div>
              {/* Remove barcode input from the form */}
              {/* <div>
                <Label htmlFor="barcode">Barcode</Label>
                <Input id="barcode" value={data.barcode} onChange={e => setData('barcode', e.target.value)} />
                {errors.barcode && <div className="text-red-500 text-xs mt-1">{errors.barcode}</div>}
              </div> */}
              <div>
                <Label htmlFor="cost_price">Cost Price</Label>
                <Input 
                  id="cost_price" 
                  type="number" 
                  min="0" 
                  step="0.01"
                  value={data.cost_price} 
                  onChange={e => {
                    const value = e.target.value;
                    const numValue = parseFloat(value);
                    if (value === '' || (!isNaN(numValue) && numValue >= 0)) {
                      setData('cost_price', value);
                    }
                  }} 
                />
                {errors.cost_price && <div className="text-red-500 text-xs mt-1">{errors.cost_price}</div>}
              </div>
              <div>
                <Label htmlFor="selling_price">Selling Price</Label>
                <Input 
                  id="selling_price" 
                  type="number" 
                  min="0" 
                  step="0.01"
                  value={data.selling_price} 
                  onChange={e => {
                    const value = e.target.value;
                    const numValue = parseFloat(value);
                    if (value === '' || (!isNaN(numValue) && numValue >= 0)) {
                      setData('selling_price', value);
                    }
                  }} 
                />
                {errors.selling_price && <div className="text-red-500 text-xs mt-1">{errors.selling_price}</div>}
              </div>
              <div>
                <Label htmlFor="supplier_id">Supplier</Label>
                <Select
                  value={data.supplier_id === null || data.supplier_id === '' ? 'none' : String(data.supplier_id)}
                  onValueChange={value => setData('supplier_id', value === 'none' ? '' : value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {inventorySuppliers.map(supplier => (
                      <SelectItem key={supplier.id} value={String(supplier.id)}>{supplier.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.supplier_id && <div className="text-red-500 text-xs mt-1">{errors.supplier_id}</div>}
              </div>
              <div>
                <Label htmlFor="stock">Stock</Label>
                <Input 
                  id="stock" 
                  type="number" 
                  min="0" 
                  step="1"
                  value={data.stock} 
                  onChange={e => {
                    const value = e.target.value;
                    const numValue = parseInt(value);
                    if (value === '' || (!isNaN(numValue) && numValue >= 0)) {
                      setData('stock', value);
                    }
                  }} 
                />
                {errors.stock && <div className="text-red-500 text-xs mt-1">{errors.stock}</div>}
              </div>
            </div>
            <div className="flex gap-4">
              <Button type="submit" disabled={processing}>{editingProduct ? 'Update' : 'Create'} Product</Button>
              <Button type="button" variant="outline" onClick={() => { reset(); setEditingProduct(null); setShowForm(false); }}>Cancel</Button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">Loading inventory data...</p>
          </div>
        ) : (
          <>
            {viewMode === 'card' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                <div key={product.id} className="bg-white dark:bg-gray-800 rounded shadow p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h2 className="font-semibold text-lg dark:text-white">{product.name}</h2>
                        <div className="text-xs text-gray-500 dark:text-gray-300">SKU: {product.sku}</div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(product)}>Edit</Button>
                      </div>
                    </div>
                    {product.supplier && (
                      <div className="text-xs text-blue-600 dark:text-blue-400 mb-2">
                        📦 Supplier: {product.supplier.name}
                      </div>
                    )}
                    <div className="text-sm text-gray-700 dark:text-gray-200 mb-2">
                      <span className="font-medium">Supplier:</span> {product.supplier ? product.supplier.name : '-'}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-200 mb-2">
                      <span className="font-medium">Cost Price:</span> ₱{product.cost_price}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-200 mb-2">
                      <span className="font-medium">Selling Price:</span> ₱{product.selling_price}
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-200 mb-2">
                      <span className="font-medium">Stock:</span> {product.stock}
                    </div>
                  </div>
                  <div className="mt-4 flex justify-center">
                    {product.barcode ? <Barcode value={product.barcode} width={2} height={50} fontSize={14} /> : '-'}
                  </div>
                </div>
              ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm bg-white dark:bg-gray-800">
                    <thead className="bg-gray-50 dark:bg-gray-800/60">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Product Name</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">SKU</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Supplier</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Cost Price</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Selling Price</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Stock</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Barcode</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {paginatedProducts.map(product => (
                        <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-4 py-3 text-gray-900 dark:text-gray-100">{product.name}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{product.sku}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {product.supplier ? product.supplier.name : '-'}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₱{product.cost_price}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">₱{product.selling_price}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{product.stock}</td>
                          <td className="px-4 py-3">
                            {product.barcode ? (
                              <div className="flex justify-center">
                                <Barcode value={product.barcode} width={1.5} height={40} fontSize={12} />
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(product)}>
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {paginatedProducts.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                            No products found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Pagination Controls - Only show in table view */}
            {viewMode === 'table' && !loading && filteredProducts.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                            className="min-w-[2.5rem]"
                          >
                            {page}
                          </Button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return (
                          <span key={page} className="px-2 text-gray-500">
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </AppLayout>
  );
}
