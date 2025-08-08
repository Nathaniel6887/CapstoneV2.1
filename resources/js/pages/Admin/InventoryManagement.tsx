import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Barcode from 'react-barcode';
import { useAppearance } from '@/hooks/use-appearance';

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
  const [showStockForm, setShowStockForm] = useState(false);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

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

  const { data: stockData, setData: setStockData, post: postStock, processing: stockProcessing, errors: stockErrors, reset: resetStock } = useForm({
    product_id: '',
    adjustment: '',
    reason: '',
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

  const handleStockAdjust = (product: Product) => {
    setStockProduct(product);
    setStockData({ product_id: String(product.id), adjustment: '', reason: '' });
    setShowStockForm(true);
  };

  const handleStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    postStock(route('admin.stock-adjustments.store'), {
      onSuccess: () => {
        resetStock();
        setShowStockForm(false);
        setStockProduct(null);
      },
    });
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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Inventory Management" />
      <div className="p-8 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold dark:text-white">Inventory Management</h1>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={fetchInventoryData}
              disabled={loading}
            >
              {loading ? '🔄 Refreshing...' : '🔄 Refresh'}
            </Button>
            <Button onClick={handleAddProduct}>
              {showForm ? 'Cancel' : 'Add New Product'}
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
                <Input id="cost_price" type="number" value={data.cost_price} onChange={e => setData('cost_price', e.target.value)} />
                {errors.cost_price && <div className="text-red-500 text-xs mt-1">{errors.cost_price}</div>}
              </div>
              <div>
                <Label htmlFor="selling_price">Selling Price</Label>
                <Input id="selling_price" type="number" value={data.selling_price} onChange={e => setData('selling_price', e.target.value)} />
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
                <Input id="stock" type="number" value={data.stock} onChange={e => setData('stock', e.target.value)} />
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inventoryProducts.map(product => (
            <div key={product.id} className="bg-white dark:bg-gray-800 rounded shadow p-6 flex flex-col justify-between h-full">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h2 className="font-semibold text-lg dark:text-white">{product.name}</h2>
                    <div className="text-xs text-gray-500 dark:text-gray-300">SKU: {product.sku}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(product)}>Edit</Button>
                    <Button size="sm" variant="outline" onClick={() => handleStockAdjust(product)}>Stock Adj.</Button>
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
        )}

        {showStockForm && stockProduct && (
          <form onSubmit={handleStockSubmit} className="space-y-4 bg-white dark:bg-gray-800 rounded shadow p-6 mt-8 max-w-md mx-auto">
            <h2 className="text-lg font-semibold mb-2 dark:text-white">Stock Adjustment for {stockProduct.name}</h2>
            <div>
              <Label htmlFor="adjustment">Adjustment (e.g., -2 for loss, 5 for add)</Label>
              <Input id="adjustment" type="number" value={stockData.adjustment} onChange={e => setStockData('adjustment', e.target.value)} />
              {stockErrors.adjustment && <div className="text-red-500 text-xs mt-1">{stockErrors.adjustment}</div>}
            </div>
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Input id="reason" value={stockData.reason} onChange={e => setStockData('reason', e.target.value)} />
              {stockErrors.reason && <div className="text-red-500 text-xs mt-1">{stockErrors.reason}</div>}
            </div>
            <div className="flex gap-4">
              <Button type="submit" disabled={stockProcessing}>Submit Adjustment</Button>
              <Button type="button" variant="outline" onClick={() => { resetStock(); setShowStockForm(false); setStockProduct(null); }}>Cancel</Button>
            </div>
          </form>
        )}
      </div>
    </AppLayout>
  );
}
