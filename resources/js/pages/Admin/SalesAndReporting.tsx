import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, LoaderCircle, BarChart3, TrendingUp, PackageSearch, Percent, Download } from 'lucide-react';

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
  // UI controls
  const [showAllSpend, setShowAllSpend] = useState(false);
  const [showAllTurnover, setShowAllTurnover] = useState(false);
  const [showAllMargins, setShowAllMargins] = useState(false);
  const VISIBLE_COUNT = 6;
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
      <div className="p-6 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600" /> Sales & Reporting
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Download reports and manage sales overrides/voids.</p>
          </div>
          <Badge variant="secondary" className="w-fit">Updated {new Date().toLocaleDateString()}</Badge>
        </div>
        
        {/* Advanced Reports */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-xl">
              <FileSpreadsheet className="w-5 h-5 text-blue-600" /> Advanced Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-6">
              <a href="/admin/reports/supplier-spend/export" target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors">
                <Download className="w-4 h-4" /> Supplier Spend (Excel)
              </a>
              <a href="/admin/reports/stock-turnover/export" target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors">
                <Download className="w-4 h-4" /> Stock Turnover (Excel)
              </a>
              <a href="/admin/reports/profit-margins/export" target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition-colors">
                <Download className="w-4 h-4" /> Profit Margins (Excel)
              </a>
              <a href="/admin/reports/sales-history/export" target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 transition-colors">
                <Download className="w-4 h-4" /> Sales History (Excel)
              </a>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-10">
                <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600 dark:text-gray-300">Loading reports...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/30 rounded-xl p-4 border border-blue-100/60 dark:border-blue-900/30">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                    <PackageSearch className="w-5 h-5" /> Supplier Spend Analysis
                  </h3>
                  <div className="space-y-2 text-sm">
                    {(showAllSpend ? supplierSpend : supplierSpend.slice(0, VISIBLE_COUNT)).map((s, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="text-gray-700 dark:text-gray-200 truncate">{s.supplier}</span>
                        <span className="font-mono font-semibold text-blue-900 dark:text-blue-100">₱{s.total_spend.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  {supplierSpend.length > VISIBLE_COUNT && (
                    <button onClick={() => setShowAllSpend(v => !v)} className="mt-3 text-xs text-blue-700 dark:text-blue-300 hover:underline">
                      {showAllSpend ? 'Show less' : `Show all (${supplierSpend.length})`}
                    </button>
                  )}
                </div>
                
                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/40 dark:to-green-900/30 rounded-xl p-4 border border-green-100/60 dark:border-green-900/30">
                  <h3 className="font-semibold text-green-800 dark:text-green-200 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" /> Stock Turnover Rate
                  </h3>
                  <div className="space-y-2 text-sm">
                    {(showAllTurnover ? stockTurnover : stockTurnover.slice(0, VISIBLE_COUNT)).map((p, i) => (
                      <div key={i}>
                        <div className="text-gray-700 dark:text-gray-200 font-medium truncate">{p.product}</div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-300 text-xs">SKU: {p.sku}</span>
                          <span className="font-mono font-semibold text-green-900 dark:text-green-100">{p.turnover}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {stockTurnover.length > VISIBLE_COUNT && (
                    <button onClick={() => setShowAllTurnover(v => !v)} className="mt-3 text-xs text-green-700 dark:text-green-300 hover:underline">
                      {showAllTurnover ? 'Show less' : `Show all (${stockTurnover.length})`}
                    </button>
                  )}
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/40 dark:to-purple-900/30 rounded-xl p-4 border border-purple-100/60 dark:border-purple-900/30">
                  <h3 className="font-semibold text-purple-800 dark:text-purple-200 mb-3 flex items-center gap-2">
                    <Percent className="w-5 h-5" /> Profit Margins
                  </h3>
                  <div className="space-y-2 text-sm">
                    {(showAllMargins ? profitMargins : profitMargins.slice(0, VISIBLE_COUNT)).map((p, i) => (
                      <div key={i}>
                        <div className="text-gray-700 dark:text-gray-200 font-medium truncate">{p.product}</div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 dark:text-gray-300 text-xs truncate">{p.supplier || 'No Supplier'}</span>
                          <span className="font-mono font-semibold text-purple-900 dark:text-purple-100">
                            ₱{p.profit.toLocaleString()} ({p.margin_percent}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {profitMargins.length > VISIBLE_COUNT && (
                    <button onClick={() => setShowAllMargins(v => !v)} className="mt-3 text-xs text-purple-700 dark:text-purple-300 hover:underline">
                      {showAllMargins ? 'Show less' : `Show all (${profitMargins.length})`}
                    </button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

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
      </div>
    </AppLayout>
  );
}
