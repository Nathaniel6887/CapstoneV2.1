import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';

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

  useEffect(() => {
    setLoading(true);
    axios.get(`/user/my-sales-data?range=${filter}`).then(response => {
      setSales(response.data || []);
      setLoading(false);
    });
  }, [filter]);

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
            Total Sales: {sales.length}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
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

        {sales.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="text-gray-500 text-base sm:text-lg">No sales found</div>
            <div className="text-gray-400 text-xs sm:text-sm mt-2">
              Start making sales to see them here
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {sales.map(sale => (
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
        )}
      </div>
    </AppLayout>
  );
} 