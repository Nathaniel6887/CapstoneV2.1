import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  Users, 
  ShoppingCart, 
  Package, 
  Plus, 
  FileText, 
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Clock,
  ChevronDown,
  LoaderCircle,
  Activity
} from 'lucide-react';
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
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Overview of your hardware supplies business
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            <span>Last updated: {new Date().toLocaleString()}</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <LoaderCircle className="h-10 w-10 animate-spin text-blue-600" />
              <span className="text-gray-600 dark:text-gray-400">Loading dashboard...</span>
            </div>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Sales</p>
                      <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                        ₱{dashboardData.sales.total.toLocaleString()}
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400">All time</p>
                    </div>
                    <div className="p-3 rounded-full bg-blue-500/20 dark:bg-blue-500/30">
                      <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Employees</p>
                      <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                        {dashboardData.employees}
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-400">Active staff</p>
                    </div>
                    <div className="p-3 rounded-full bg-green-500/20 dark:bg-green-500/30">
                      <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Total Orders</p>
                      <p className="text-3xl font-bold text-purple-900 dark:text-purple-100">
                        {dashboardData.orders.total}
                      </p>
                      <p className="text-xs text-purple-600 dark:text-purple-400">
                        {dashboardData.orders.pending} pending
                      </p>
                    </div>
                    <div className="p-3 rounded-full bg-purple-500/20 dark:bg-purple-500/30">
                      <ShoppingCart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Total Products</p>
                      <p className="text-3xl font-bold text-orange-900 dark:text-orange-100">
                        {dashboardData.products}
                      </p>
                      <p className="text-xs text-orange-600 dark:text-orange-400">In inventory</p>
                    </div>
                    <div className="p-3 rounded-full bg-orange-500/20 dark:bg-orange-500/30">
                      <Package className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="default" className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Sale
                  </Button>
                  <Button variant="outline" className="shadow-sm">
                    <Package className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                  <Button variant="outline" className="shadow-sm">
                    <Users className="w-4 h-4 mr-2" />
                    Manage Employees
                  </Button>
                  
                  {/* Report Generation Dropdown */}
                  <div className="relative report-dropdown">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowReportMenu(!showReportMenu)}
                      disabled={reportLoading}
                      className="shadow-sm"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {reportLoading ? 'Generating...' : 'Generate Report'}
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                    
                    {showReportMenu && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                        <div className="p-2">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                            Select Report Type
                          </div>
                          <div className="space-y-1 p-2">
                            <button
                              onClick={() => generateReport('supplier-spend')}
                              className="w-full text-left px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-700 dark:hover:text-blue-400 rounded-md flex items-center transition-colors"
                            >
                              <Users className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                              Supplier Spend Analysis
                            </button>
                            <button
                              onClick={() => generateReport('stock-turnover')}
                              className="w-full text-left px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-950/30 hover:text-green-700 dark:hover:text-green-400 rounded-md flex items-center transition-colors"
                            >
                              <Activity className="w-4 h-4 mr-2 text-green-600 dark:text-green-400" />
                              Stock Turnover Rate
                            </button>
                            <button
                              onClick={() => generateReport('profit-margins')}
                              className="w-full text-left px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-purple-700 dark:hover:text-purple-400 rounded-md flex items-center transition-colors"
                            >
                              <TrendingUp className="w-4 h-4 mr-2 text-purple-600 dark:text-purple-400" />
                              Profit Margins
                            </button>
                            <button
                              onClick={() => generateReport('sales-history')}
                              className="w-full text-left px-3 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-700 dark:hover:text-orange-400 rounded-md flex items-center transition-colors"
                            >
                              <TrendingUp className="w-4 h-4 mr-2 text-orange-600 dark:text-orange-400" />
                              Sales History
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Alerts and Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
              {/* Low Stock Alerts */}
              <Card className="border-l-4 border-l-yellow-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                      <AlertTriangle className="w-5 h-5" />
                      Low Stock Alerts
                    </CardTitle>
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                      {dashboardData.lowStockAlerts ? dashboardData.lowStockAlerts.length : 0}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {dashboardData.lowStockAlerts && dashboardData.lowStockAlerts.length > 0 ? (
                    <div className="space-y-2.5">
                      {dashboardData.lowStockAlerts.slice(0, 4).map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center p-2.5 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-yellow-900 dark:text-yellow-100 truncate">
                              {item.product}
                            </div>
                            <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">
                              SKU: {item.sku}
                            </div>
                          </div>
                          <Badge variant="destructive" className="ml-2 shrink-0">
                            {item.qty}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      No low stock alerts
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Dead Stocks */}
              <Card className="border-l-4 border-l-red-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-semibold flex items-center gap-2 text-red-700 dark:text-red-400">
                      <TrendingDown className="w-5 h-5" />
                      Dead Stocks
                    </CardTitle>
                    <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                      {dashboardData.deadStockProducts ? dashboardData.deadStockProducts.length : 0}
                    </Badge>
                  </div>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">No sales in 7+ days</p>
                </CardHeader>
                <CardContent>
                  {dashboardData.deadStockProducts && dashboardData.deadStockProducts.length > 0 ? (
                    <div className="space-y-2.5">
                      {dashboardData.deadStockProducts.slice(0, 4).map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-start p-2.5 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900/30">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-red-900 dark:text-red-100 truncate">
                              {item.product}
                            </div>
                            <div className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                              SKU: {item.sku}
                            </div>
                          </div>
                          <div className="text-right ml-2 shrink-0">
                            <div className="font-semibold text-sm text-red-900 dark:text-red-100">
                              {item.qty}
                            </div>
                            <div className="text-xs text-red-600 dark:text-red-400">
                              ₱{item.price}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      No dead stock products
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Recent Sales */}
              <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <TrendingUp className="w-5 h-5" />
                    Recent Sales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {dashboardData.recentSales.length > 0 ? (
                    <div className="space-y-2.5">
                      {dashboardData.recentSales.map((sale: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-start p-2.5 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-blue-900 dark:text-blue-100 truncate">
                              {sale.customer}
                            </div>
                            <div className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                              {sale.id}
                            </div>
                          </div>
                          <div className="text-right ml-2 shrink-0">
                            <div className="font-semibold text-sm text-blue-900 dark:text-blue-100">
                              ₱{sale.amount.toLocaleString()}
                            </div>
                            <div className="text-xs text-blue-600 dark:text-blue-400">
                              {sale.date}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                      No recent sales
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2 text-green-700 dark:text-green-400">
                    <Activity className="w-5 h-5" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center p-2.5 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900/30">
                      <span className="text-sm text-green-700 dark:text-green-400">Today's Sales:</span>
                      <span className="font-semibold text-green-900 dark:text-green-100">
                        ₱{dashboardData.sales.today.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900/30">
                      <span className="text-sm text-green-700 dark:text-green-400">This Week:</span>
                      <span className="font-semibold text-green-900 dark:text-green-100">
                        ₱{dashboardData.sales.thisWeek.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900/30">
                      <span className="text-sm text-green-700 dark:text-green-400">This Month:</span>
                      <span className="font-semibold text-green-900 dark:text-green-100">
                        ₱{dashboardData.sales.thisMonth.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-100 dark:border-green-900/30">
                      <span className="text-sm text-green-700 dark:text-green-400">Total Suppliers:</span>
                      <span className="font-semibold text-green-900 dark:text-green-100">
                        {dashboardData.suppliers}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
