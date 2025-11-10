import React, { useState, useEffect, useMemo } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { LayoutGrid, Table2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'My Sales', href: '/user/my-sales' },
];

const FILTERS = [
  { label: 'Today', value: 'day' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
];


interface Sale {
  id: number;
  total: number;
  status: string;
  created_at: string;
  items: Array<{
    id: number;
    quantity: number;
    price: number;
    override_price?: number;
    total: number;
    product: {
      name: string;
      sku: string;
    };
  }>;
}

export default function MySales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('day');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  useEffect(() => {
    setLoading(true);
    axios.get(`/user/my-sales-data?range=${filter}`).then(response => {
      setSales(response.data || []);
      setLoading(false);
    });
  }, [filter]);

  // Filter sales by date range
  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
      if (!dateFrom && !dateTo) return true;
      
      const saleDate = new Date(sale.created_at);
      saleDate.setHours(0, 0, 0, 0);
      
      if (dateFrom) {
        const fromDate = new Date(dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        if (saleDate < fromDate) return false;
      }
      
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (saleDate > toDate) return false;
      }
      
      return true;
    });
  }, [sales, dateFrom, dateTo]);

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="My Sales" />
        <div className="p-2 sm:p-4 lg:p-8">
          <div className="flex items-center justify-center py-8 sm:py-12">
            <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600 text-sm sm:text-base">Loading sales...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="My Sales" />
      <div className="p-2 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
          <h1 className="text-xl sm:text-2xl font-bold">My Sales History</h1>
          <div className="text-xs sm:text-sm text-gray-500">
            {dateFrom || dateTo ? (
              <>Showing: {filteredSales.length} of {sales.length} sales</>
            ) : (
              <>Total Sales: {sales.length}</>
            )}
          </div>
        </div>

        {/* Filters Section */}
        <Card className="p-4 shadow-sm">
          <div className="space-y-4">
            {/* Time Period Filter */}
            <div>
              <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Time Period</Label>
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
              <div className="flex flex-wrap gap-2">
                {FILTERS.map(f => (
                  <button
                    key={f.value}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border text-xs sm:text-sm font-medium transition-colors ${filter === f.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`}
                    onClick={() => setFilter(f.value)}
                  >
                    {f.label}
                  </button>
                ))}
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

        {/* Filtered Sales */}
        {filteredSales.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="text-gray-500 text-base sm:text-lg">No sales found</div>
            <div className="text-gray-400 text-xs sm:text-sm mt-2">
              {dateFrom || dateTo ? 'No sales found in the selected date range' : 'Start making sales to see them here'}
            </div>
          </div>
        ) : viewMode === 'card' ? (
          <div className="space-y-4 sm:space-y-6">
            {filteredSales.map(sale => (
              <div key={sale.id} className="bg-white rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-0 mb-3 sm:mb-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold">Sale #{sale.id}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(sale.created_at).toLocaleDateString()} at {new Date(sale.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl sm:text-2xl font-bold text-green-600">₱{sale.total}</div>
                    <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      sale.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {sale.status}
                    </div>
                  </div>
                </div>

                <div className="border-t pt-3 sm:pt-4">
                  <h4 className="font-medium mb-2 text-sm sm:text-base">Items:</h4>
                  <div className="space-y-2">
                    {sale.items.map(item => (
                      <div key={item.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0 text-xs sm:text-sm">
                        <div className="flex-1 min-w-0">
                          <span className="font-medium truncate">{item.product.name}</span>
                          <span className="text-gray-500 ml-2">(SKU: {item.product.sku})</span>
                        </div>
                        <div className="text-right sm:text-left">
                          <div>{item.quantity} x ₱{item.price}</div>
                          {item.override_price && (
                            <div className="text-xs text-blue-600">
                              Override: ₱{item.override_price}
                            </div>
                          )}
                          <div className="font-medium">₱{item.total}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-white shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sale #</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date & Time</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Items</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Amount</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-medium text-sm">#{sale.id}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                        <div>{new Date(sale.created_at).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">{new Date(sale.created_at).toLocaleTimeString()}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="space-y-1">
                          {sale.items.map((item) => (
                            <div key={item.id} className="text-xs">
                              <span className="font-medium">{item.product.name}</span>
                              <span className="text-gray-500 ml-1">(SKU: {item.product.sku})</span>
                              <div className="text-gray-600">
                                {item.quantity} x ₱{item.price}
                                {item.override_price && (
                                  <span className="text-blue-600 ml-1">(Override: ₱{item.override_price})</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-bold text-green-600">₱{sale.total}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          sale.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {sale.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
} 