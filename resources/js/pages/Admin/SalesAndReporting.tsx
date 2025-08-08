import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const breadcrumbs = [
  { title: 'Dashboard', href: '/admin/dashboard' },
  { title: 'Sales & Reporting', href: '/admin/sales-and-reporting' },
];

export default function SalesAndReporting() {
  // Automatically follow system appearance
  useAppearance();
  // State for reports
  const [supplierSpend, setSupplierSpend] = useState<any[]>([]);
  const [stockTurnover, setStockTurnover] = useState<any[]>([]);
  const [profitMargins, setProfitMargins] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [voidSaleId, setVoidSaleId] = useState('');
  const [saleResult, setSaleResult] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [overrideItems, setOverrideItems] = useState([
    { product_id: '', quantity: '1', price: '', override_price: '', original_price: '' },
  ]);

  // Fetch reports and products
  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/admin/reports/supplier-spend'),
      axios.get('/admin/reports/stock-turnover'),
      axios.get('/admin/reports/profit-margins'),
      axios.get('/admin/products/list'), // Updated endpoint
    ]).then(([spend, turnover, margins, productsRes]) => {
      setSupplierSpend(spend.data);
      setStockTurnover(turnover.data);
      setProfitMargins(margins.data);
      setProducts(productsRes.data || []);
    }).catch(() => {
      // If products endpoint doesn't exist, we'll work with product IDs
      setProducts([]);
    }).finally(() => setLoading(false));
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
    } catch (err: any) {
      alert('Error voiding sale: ' + (err?.response?.data?.error || 'Error'));
    } finally {
      setVoiding(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Sales & Reporting" />
      <div className="p-8 space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">Sales & Reporting</h1>
        
        {/* Advanced Reports */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">Advanced Reports</h2>
          <div className="flex gap-4 mb-6">
            <a href="/admin/reports/supplier-spend/export" target="_blank" rel="noopener" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors">Download Supplier Spend (Excel)</a>
            <a href="/admin/reports/stock-turnover/export" target="_blank" rel="noopener" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors">Download Stock Turnover (Excel)</a>
            <a href="/admin/reports/profit-margins/export" target="_blank" rel="noopener" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition-colors">Download Profit Margins (Excel)</a>
            <a href="/admin/reports/sales-history/export" target="_blank" rel="noopener" className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 transition-colors">Download Sales History (Excel)</a>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600 dark:text-gray-300">Loading reports...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg p-4">
                <h3 className="font-bold text-blue-800 dark:text-blue-200 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Supplier Spend Analysis
                </h3>
                <div className="space-y-2">
                  {supplierSpend.map((s, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700 dark:text-gray-200">{s.supplier}</span>
                      <span className="font-mono font-semibold text-blue-800 dark:text-blue-200">₱{s.total_spend.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg p-4">
                <h3 className="font-bold text-green-800 dark:text-green-200 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Stock Turnover Rate
                </h3>
                <div className="space-y-2">
                  {stockTurnover.map((p, i) => (
                    <div key={i} className="text-sm">
                      <div className="text-gray-700 dark:text-gray-200 font-medium">{p.product}</div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-300 text-xs">SKU: {p.sku}</span>
                        <span className="font-mono font-semibold text-green-800 dark:text-green-200">{p.turnover}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 rounded-lg p-4">
                <h3 className="font-bold text-purple-800 dark:text-purple-200 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Profit Margins
                </h3>
                <div className="space-y-2">
                  {profitMargins.map((p, i) => (
                    <div key={i} className="text-sm">
                      <div className="text-gray-700 dark:text-gray-200 font-medium">{p.product}</div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 dark:text-gray-300 text-xs">{p.supplier || 'No Supplier'}</span>
                        <span className="font-mono font-semibold text-purple-800 dark:text-purple-200">
                          ₱{p.profit.toLocaleString()} ({p.margin_percent}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Price Override (Discount/Nego) */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Override Prices (Discounts/Negotiations)</h2>
              <div className="text-sm text-gray-500 dark:text-gray-300">Create sale with custom pricing</div>
            </div>
            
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
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Item
                  </button>
                </div>
                
                {overrideItems.map((item, idx) => {
                  const selectedProduct = products.find(p => String(p.id) === item.product_id);
                  return (
                    <div key={idx} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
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
              <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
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
          </div>

          {/* Void Transaction */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Void Transaction</h2>
              <div className="text-sm text-gray-500 dark:text-gray-300">Cancel completed sales</div>
            </div>
            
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
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
