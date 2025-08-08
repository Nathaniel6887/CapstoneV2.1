import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const breadcrumbs = [
  { title: 'Dashboard', href: '/dashboard' },
];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>({
    sales: { total: 0, today: 0, thisWeek: 0, thisMonth: 0 },
    employees: 0,
    orders: { total: 0, pending: 0, completed: 0 },
    products: 0,
    suppliers: 0,
    lowStockAlerts: [],
    deadStockProducts: [],
    recentSales: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.report-dropdown')) {
        setShowReportMenu(false);
      }
    };

    if (showReportMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showReportMenu]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch dashboard data from multiple endpoints
      const [salesStatsRes, employeesRes, productsRes, suppliersRes, allSalesRes, lowStockRes, deadStockRes] = await Promise.all([
        axios.get('/admin/sales/stats'),
        axios.get('/admin/employees/list'),
        axios.get('/admin/products/list'),
        axios.get('/admin/suppliers/list'),
        axios.get('/admin/sales'),
        axios.get('/admin/products/low-stock'),
        axios.get('/admin/products/dead-stock')
      ]);

      // Process sales data
      const salesData = allSalesRes.data || [];

      // Get recent sales (last 4 sales)
      const recentSales = salesData.slice(0, 4).map((sale: any) => ({
        id: `SALE-${sale.id}`,
        customer: sale.user?.name || 'Unknown',
        amount: sale.total,
        date: new Date(sale.created_at).toLocaleDateString()
      }));

      setDashboardData({
        sales: {
          total: salesStatsRes.data?.total_sales || 0,
          today: salesStatsRes.data?.today_sales || 0,
          thisWeek: salesStatsRes.data?.this_week_sales || 0,
          thisMonth: salesStatsRes.data?.this_month_sales || 0
        },
        employees: employeesRes.data?.length || 0,
        orders: {
          total: salesData.length,
          pending: 0, // We can add this later if needed
          completed: salesData.length
        },
        products: productsRes.data?.length || 0,
        suppliers: suppliersRes.data?.length || 0,
        lowStockAlerts: lowStockRes.data || [],
        deadStockProducts: deadStockRes.data || [],
        recentSales
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Report generation functions
  const generateReport = async (reportType: string) => {
    setReportLoading(true);
    setShowReportMenu(false);
    
    try {
      const endpoints = {
        'supplier-spend': '/admin/reports/supplier-spend/export',
        'stock-turnover': '/admin/reports/stock-turnover/export',
        'profit-margins': '/admin/reports/profit-margins/export',
        'sales-history': '/admin/reports/sales-history/export'
      };

      const endpoint = endpoints[reportType as keyof typeof endpoints];
      if (!endpoint) {
        throw new Error('Invalid report type');
      }

      // Create a temporary link to trigger download
      const link = document.createElement('a');
      link.href = endpoint;
      link.target = '_blank';
      link.download = `${reportType}_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report. Please try again.');
    } finally {
      setReportLoading(false);
    }
  };



  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Admin Dashboard" />
      <div className="p-8 space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Hardware Supplies Admin Dashboard</h1>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading dashboard...</span>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-medium">Total Sales</p>
                    <p className="text-2xl font-bold text-blue-800">₱{dashboardData.sales.total.toLocaleString()}</p>
                    <p className="text-blue-600 text-xs">All time</p>
                  </div>
                  <div className="text-blue-600">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-600 text-sm font-medium">Total Employees</p>
                    <p className="text-2xl font-bold text-green-800">{dashboardData.employees}</p>
                    <p className="text-green-600 text-xs">Active staff</p>
                  </div>
                  <div className="text-green-600">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-600 text-sm font-medium">Total Orders</p>
                    <p className="text-2xl font-bold text-purple-800">{dashboardData.orders.total}</p>
                    <p className="text-purple-600 text-xs">{dashboardData.orders.pending} pending</p>
                  </div>
                  <div className="text-purple-600">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-600 text-sm font-medium">Total Products</p>
                    <p className="text-2xl font-bold text-orange-800">{dashboardData.products}</p>
                    <p className="text-orange-600 text-xs">In inventory</p>
                  </div>
                  <div className="text-orange-600">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
              <div className="flex flex-wrap gap-4">
                <Button variant="default" className="bg-blue-600 hover:bg-blue-700">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create Sale
                </Button>
                <Button variant="outline">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Add Product
                </Button>
                <Button variant="outline">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Manage Employees
                </Button>
                
                {/* Report Generation Dropdown */}
                <div className="relative report-dropdown">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowReportMenu(!showReportMenu)}
                    disabled={reportLoading}
                    className="flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    {reportLoading ? 'Generating...' : 'Generate Report'}
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </Button>
                  
                  {showReportMenu && (
                    <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                      <div className="p-2">
                        <div className="text-sm font-medium text-gray-700 px-3 py-2 border-b border-gray-100">
                          Select Report Type
                        </div>
                        <div className="space-y-1">
                          <button
                            onClick={() => generateReport('supplier-spend')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded flex items-center"
                          >
                            <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Supplier Spend Analysis
                          </button>
                          <button
                            onClick={() => generateReport('stock-turnover')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 rounded flex items-center"
                          >
                            <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            Stock Turnover Rate
                          </button>
                          <button
                            onClick={() => generateReport('profit-margins')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded flex items-center"
                          >
                            <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            Profit Margins
                          </button>
                          <button
                            onClick={() => generateReport('sales-history')}
                            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded flex items-center"
                          >
                            <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Sales History
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Alerts and Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Low Stock Alerts */}
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
                <h2 className="font-semibold text-yellow-700 mb-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    Low Stock Alerts
                  </div>
                  <span className="text-sm bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full">
                    {dashboardData.lowStockAlerts ? dashboardData.lowStockAlerts.length : 0}
                  </span>
                </h2>
                {dashboardData.lowStockAlerts && dashboardData.lowStockAlerts.length > 0 ? (
                  <div className="space-y-2">
                    {dashboardData.lowStockAlerts.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-yellow-100 rounded">
                        <div>
                          <div className="font-medium text-yellow-800">{item.product}</div>
                          <div className="text-xs text-yellow-600">SKU: {item.sku}</div>
                        </div>
                        <span className="font-bold text-yellow-800">{item.qty} left</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-500">No low stock alerts.</span>
                )}
              </div>

              {/* Dead Stocks */}
              <div className="bg-red-50 border-l-4 border-red-400 p-6 rounded-lg">
                <h2 className="font-semibold text-red-700 mb-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                    Dead Stocks
                  </div>
                  <span className="text-sm bg-red-200 text-red-800 px-2 py-1 rounded-full">
                    {dashboardData.deadStockProducts ? dashboardData.deadStockProducts.length : 0}
                  </span>
                </h2>
                <p className="text-xs text-red-600 mb-3">No sales in 7+ days</p>
                {dashboardData.deadStockProducts && dashboardData.deadStockProducts.length > 0 ? (
                  <div className="space-y-2">
                    {dashboardData.deadStockProducts.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-red-100 rounded">
                        <div>
                          <div className="font-medium text-red-800">{item.product}</div>
                          <div className="text-xs text-red-600">SKU: {item.sku}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-red-800">{item.qty} in stock</div>
                          <div className="text-xs text-red-600">₱{item.price}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-500">No dead stock products.</span>
                )}
              </div>

              {/* Recent Sales */}
              <div className="bg-blue-50 border-l-4 border-blue-400 p-6 rounded-lg">
                <h2 className="font-semibold text-blue-700 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Recent Sales
                </h2>
                {dashboardData.recentSales.length > 0 ? (
                  <div className="space-y-2">
                    {dashboardData.recentSales.map((sale: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-blue-100 rounded">
                        <div>
                          <div className="font-medium text-blue-800">{sale.customer}</div>
                          <div className="text-xs text-blue-600">{sale.id}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-blue-800">₱{sale.amount.toLocaleString()}</div>
                          <div className="text-xs text-blue-600">{sale.date}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-500">No recent sales.</span>
                )}
              </div>

              {/* Quick Stats */}
              <div className="bg-green-50 border-l-4 border-green-400 p-6 rounded-lg">
                <h2 className="font-semibold text-green-700 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Quick Stats
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-green-700">Today's Sales:</span>
                    <span className="font-bold text-green-800">₱{dashboardData.sales.today.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-green-700">This Week:</span>
                    <span className="font-bold text-green-800">₱{dashboardData.sales.thisWeek.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-green-700">This Month:</span>
                    <span className="font-bold text-green-800">₱{dashboardData.sales.thisMonth.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-green-700">Total Suppliers:</span>
                    <span className="font-bold text-green-800">{dashboardData.suppliers}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
