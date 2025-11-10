import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileSpreadsheet, LoaderCircle, BarChart3, PackageSearch, Percent, Download, TrendingUp } from 'lucide-react';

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

  // Fetch reports
  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/admin/reports/supplier-spend'),
      axios.get('/admin/reports/stock-turnover'),
      axios.get('/admin/reports/profit-margins'),
    ]).then(([spend, turnover, margins]) => {
      setSupplierSpend(spend.data);
      setStockTurnover(turnover.data);
      setProfitMargins(margins.data);
    }).catch(() => {
      // Handle errors silently
    }).finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Sales & Reporting" />
      <div className="p-6 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold dark:text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600" /> Sales & Reporting
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Download reports and view analytics.</p>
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
      </div>
    </AppLayout>
  );
}
