import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, LoaderCircle, TrendingUp, Download, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Sales Management', href: '/admin/sales-management' },
];

export default function SalesManagement() {
  // Automatically follow system appearance
  useAppearance();
  const [loading, setLoading] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [voidSaleId, setVoidSaleId] = useState('');
  const [saleResult, setSaleResult] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [overrideItems, setOverrideItems] = useState([
    { product_id: '', quantity: '1', price: '', override_price: '', original_price: '' },
  ]);
  const [allSales, setAllSales] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Calculate pagination
  const totalPages = Math.ceil(allSales.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedSales = allSales.slice(startIndex, endIndex);

  // Reset to page 1 when sales data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [allSales.length]);

  // Fetch products and all sales
  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/admin/products/list'),
      axios.get('/admin/sales')
    ])
      .then(([productsRes, salesRes]) => {
        setProducts(productsRes.data || []);
        setAllSales(salesRes.data || []);
      })
      .catch(() => {
        setProducts([]);
        setAllSales([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Handlers for price override sale
  const handleOverrideChange = (idx: number, field: string, value: any) => {
    setOverrideItems(items => {
      const newItems = items.map((item, i) => {
        if (i === idx) {
          const updatedItem = { ...item, [field]: value };
          // Auto-fill original price when product is selected
          if (field === 'product_id' && value) {
            const product = products.find(p => String(p.id) === value);
            if (product) {
              updatedItem.product_id = String(product.id);
              updatedItem.original_price = product.selling_price;
              updatedItem.price = product.selling_price;
            }
          }
          return updatedItem;
        }
        return item;
      });
      return newItems;
    });
  };

  const addOverrideItem = () => {
    setOverrideItems(items => [...items, { product_id: '', quantity: '1', price: '', override_price: '', original_price: '' }]);
  };

  const removeOverrideItem = (idx: number) => {
    setOverrideItems(items => items.filter((_, i) => i !== idx));
  };

  const calculateTotal = () => {
    return overrideItems.reduce((total, item) => {
      const price = item.override_price || item.price;
      return total + (parseFloat(price) || 0) * (parseInt(item.quantity) || 0);
    }, 0);
  };

  const submitOverrideSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/admin/sales', { items: overrideItems });
      setSaleResult(res.data);
      // Reset form on success
      if (res.data.success) {
        setOverrideItems([{ product_id: '', quantity: '1', price: '', override_price: '', original_price: '' }]);
        // Refresh sales list to show new sale
        const salesRes = await axios.get('/admin/sales');
        setAllSales(salesRes.data || []);
      }
    } catch (err: any) {
      setSaleResult({ error: err?.response?.data?.message || 'Error' });
    } finally {
      setLoading(false);
    }
  };

  // Handler for voiding sale
  const submitVoid = async (e: React.FormEvent) => {
    e.preventDefault();
    setVoiding(true);
    try {
      await axios.post(`/admin/sales/${voidSaleId}/void`, { reason: voidReason });
      alert('Sale voided successfully');
      setVoidSaleId('');
      setVoidReason('');
      // Refresh sales list to show voided sale
      const salesRes = await axios.get('/admin/sales');
      setAllSales(salesRes.data || []);
    } catch (err: any) {
      alert('Error voiding sale: ' + (err?.response?.data?.error || 'Error'));
    } finally {
      setVoiding(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Sales Management" />
      <div className="p-6 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold dark:text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-600" /> Sales Management
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Override prices and void transactions.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Price Override (Discount/Nego) */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="w-5 h-5 text-blue-600" /> Override Prices (Discounts/Negotiations)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 dark:text-gray-300 mb-4">Create sale with custom pricing</div>
            
            <form onSubmit={submitOverrideSale} className="space-y-4">
              {/* Items Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-700">Sale Items</h3>
                  <button 
                    type="button" 
                    onClick={addOverrideItem}
                    className="inline-flex items-center px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                  >
                    <Download className="w-4 h-4 mr-1 rotate-90" />
                    Add Item
                  </button>
                </div>
                
                {overrideItems.map((item, idx) => {
                  const selectedProduct = products.find(p => String(p.id) === item.product_id);
                  return (
                    <div key={idx} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 space-y-3 border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">Item {idx + 1}</span>
                        {overrideItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeOverrideItem(idx)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Product</label>
                          <Select
                            value={item.product_id}
                            onValueChange={value => handleOverrideChange(idx, 'product_id', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map(product => (
                                <SelectItem key={product.id} value={String(product.id)}>
                                  {product.name} (SKU: {product.sku})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {products.length === 0 && (
                            <div className="text-xs text-amber-600 mt-1">
                              Loading products...
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Quantity</label>
                          <input
                            type="number"
                            min={1}
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={e => handleOverrideChange(idx, 'quantity', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Original Price</label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="₱0.00"
                            value={item.original_price}
                            onChange={e => handleOverrideChange(idx, 'original_price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Override Price</label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="₱0.00"
                            value={item.override_price}
                            onChange={e => handleOverrideChange(idx, 'override_price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Final Price</label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="₱0.00"
                            value={item.override_price || item.original_price}
                            onChange={e => handleOverrideChange(idx, 'price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">
                          Item Total: <span className="font-semibold text-gray-800">
                            ₱{((parseFloat(item.override_price || item.original_price) || 0) * (parseInt(item.quantity) || 0)).toFixed(2)}
                          </span>
                        </span>
                        {item.override_price && (
                          <span className="text-green-600 font-medium">
                            Discount: ₱{((parseFloat(item.original_price) || 0) - (parseFloat(item.override_price) || 0)).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Total Section */}
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-100 dark:border-blue-900/30">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">Total Sale Amount:</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">₱{calculateTotal().toFixed(2)}</span>
                </div>
              </div>
              
              {/* Submit Button */}
              <button 
                type="submit" 
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Create Sale with Override Prices'}
              </button>
              
              {/* Result Message */}
              {saleResult && (
                <div className={`p-3 rounded-lg text-sm ${
                  saleResult.error 
                    ? 'bg-red-50 text-red-700 border border-red-200' 
                    : 'bg-green-50 text-green-700 border border-green-200'
                }`}>
                  {saleResult.error ? saleResult.error : `Sale created successfully! Sale ID: ${saleResult.sale_id}`}
                </div>
              )}
            </form>
            </CardContent>
          </Card>

          {/* Void Transaction */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileSpreadsheet className="w-5 h-5 text-red-600" /> Void Transaction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 dark:text-gray-300 mb-4">Cancel completed sales</div>
            
            <form onSubmit={submitVoid} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Sale ID</label>
                <input 
                  type="text" 
                  placeholder="Enter Sale ID to void"
                  value={voidSaleId} 
                  onChange={e => setVoidSaleId(e.target.value)} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  required 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Reason for Void</label>
                <textarea
                  placeholder="Enter the reason for voiding this sale..."
                  value={voidReason} 
                  onChange={e => setVoidReason(e.target.value)} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  rows={3}
                  required
                />
              </div>
              
              <button 
                type="submit" 
                className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 focus:ring-4 focus:ring-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={voiding}
              >
                {voiding ? 'Voiding...' : 'Void Sale'}
              </button>
            </form>
            </CardContent>
          </Card>
        </div>

        {/* All Sales Section */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShoppingCart className="w-5 h-5 text-green-600" /> All Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <LoaderCircle className="h-6 w-6 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600 dark:text-gray-300">Loading sales...</span>
              </div>
            ) : allSales.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No sales found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Sale ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">User</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Date & Time</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Items</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Total</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200">Void Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {paginatedSales.map((sale: any) => (
                      <tr key={sale.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 ${sale.status === 'voided' ? 'bg-red-50/50 dark:bg-red-950/20' : ''}`}>
                        <td className="px-4 py-3 text-gray-900 dark:text-gray-100 font-medium">
                          #{sale.id}
                          {sale.status === 'voided' && (
                            <span className="ml-2 text-xs text-red-600 dark:text-red-400">(VOIDED)</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{sale.user?.name || 'Unknown'}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {new Date(sale.created_at).toLocaleDateString()} {new Date(sale.created_at).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          <div className="space-y-1">
                            {sale.items?.slice(0, 2).map((item: any) => (
                              <div key={item.id} className="text-xs">
                                {item.product?.name || 'Unknown'} (x{item.quantity})
                              </div>
                            ))}
                            {sale.items?.length > 2 && (
                              <div className="text-xs text-gray-400">+{sale.items.length - 2} more</div>
                            )}
                          </div>
                        </td>
                        <td className={`px-4 py-3 font-semibold ${sale.status === 'voided' ? 'text-red-600 dark:text-red-400 line-through' : 'text-green-600 dark:text-green-400'}`}>
                          ₱{parseFloat(sale.total || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge 
                            variant={sale.status === 'completed' ? 'default' : 'destructive'}
                            className={
                              sale.status === 'completed' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                            }
                          >
                            {sale.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {sale.status === 'voided' && sale.void_log && sale.void_log.length > 0 ? (
                            <div className="space-y-1">
                              <div className="text-xs font-medium text-red-600 dark:text-red-400">
                                {sale.void_log[0].reason}
                              </div>
                              {sale.void_log[0].user && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  Voided by: {sale.void_log[0].user.name}
                                </div>
                              )}
                              {sale.voided_at && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(sale.voided_at).toLocaleDateString()} {new Date(sale.voided_at).toLocaleTimeString()}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && allSales.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {startIndex + 1} to {Math.min(endIndex, allSales.length)} of {allSales.length} sales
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
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

