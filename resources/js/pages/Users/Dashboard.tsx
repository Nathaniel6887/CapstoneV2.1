import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertTriangle } from 'lucide-react';
import { BarChart2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [monthSales, setMonthSales] = useState(0);
    const [todaySales, setTodaySales] = useState(0);
    const [incomingDelivery, setIncomingDelivery] = useState<number | null>(null);
    const [lowStock, setLowStock] = useState<any[]>([]);
    const [deadStock, setDeadStock] = useState<any[]>([]);
    const [weekSales, setWeekSales] = useState(0);
    const [weekStats, setWeekStats] = useState({
        total: 0,
        topProduct: null as null | { name: string; qty: number },
        products: [] as { name: string; qty: number }[],
    });
    const [upcomingDeliveries, setUpcomingDeliveries] = useState<any[]>([]);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            axios.get('/user/my-sales-data?range=month'),
            axios.get('/user/my-sales-data?range=week'),
            axios.get('/user/my-sales-data?range=day'),
            axios.get('/user/orders/incoming').catch(() => ({ data: [] })),
            axios.get('/user/products/list').catch(() => ({ data: [] })),
        ]).then(([monthRes, weekRes, todayRes, incomingRes, productsRes]) => {
            setMonthSales((monthRes.data || []).reduce((sum: number, sale: any) => sum + (parseFloat(sale.total) || 0), 0));
            setTodaySales((todayRes.data || []).reduce((sum: number, sale: any) => sum + (parseFloat(sale.total) || 0), 0));
            setIncomingDelivery(Array.isArray(incomingRes.data) ? incomingRes.data.length : null);
            setUpcomingDeliveries(Array.isArray(incomingRes.data) ? incomingRes.data : []);
            const products = productsRes.data || [];
            setLowStock(products.filter((p: any) => p.stock !== undefined && p.stock <= 5));
            
            // Calculate dead stock from products (no sales in 7+ days)
            const now = new Date();
            const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
            const deadStockItems = products.filter((p: any) => {
                const lastUpdated = new Date(p.updated_at);
                return lastUpdated < sevenDaysAgo && p.stock > 0;
            }).map((p: any) => ({
                sku: p.sku,
                product: p.name,
                qty: p.stock,
                price: p.selling_price
            }));
            setDeadStock(deadStockItems);

            // Weekly stats
            const weekData = weekRes.data || [];
            console.log('Weekly data structure:', weekData); // Debug log
            const total = weekData.reduce((sum: number, sale: any) => sum + (parseFloat(sale.total) || 0), 0);
            // Aggregate product sales for the week
            const productMap: Record<string, { name: string; qty: number }> = {};
            weekData.forEach((sale: any) => {
                console.log('Sale items structure:', sale.items); // Debug log
                (sale.items || []).forEach((item: any) => {
                    console.log('Individual item:', item); // Debug log
                    // Handle case where item.product might be an object or string
                    const productName = typeof item.product === 'string' ? item.product : 
                                      (item.product?.name || item.product?.product_name || 'Unknown Product');
                    const productKey = productName;
                    
                    // Convert quantity to number and handle different possible field names
                    const quantity = parseFloat(item.qty) || parseFloat(item.quantity) || 0;
                    console.log('Product:', productName, 'Quantity:', quantity); // Debug log
                    
                    if (!productMap[productKey]) {
                        productMap[productKey] = { name: productName, qty: 0 };
                    }
                    productMap[productKey].qty += quantity;
                });
            });
            console.log('Final product map:', productMap); // Debug log
            const productsArr = Object.values(productMap).sort((a, b) => b.qty - a.qty);
            setWeekStats({
                total: total || 0,
                topProduct: productsArr[0] || null,
                products: productsArr.slice(1) || [],
            });
        }).finally(() => setLoading(false));
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-2 sm:gap-4 rounded-xl p-2 sm:p-4 overflow-x-auto">
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-4 sm:mb-6 lg:mb-8">
                    {/* Incoming Delivery */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-md border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center transition-transform hover:scale-[1.025] hover:shadow-lg duration-150 min-h-[120px] sm:min-h-[140px]">
                        <div className="text-sm sm:text-base font-medium text-gray-500 dark:text-gray-300 mb-1 sm:mb-2 tracking-wide text-center">Incoming Delivery</div>
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-blue-600 dark:text-blue-400 flex items-center justify-center">
                            {loading ? <span className="animate-pulse">...</span> : incomingDelivery !== null ? incomingDelivery : 'N/A'}
                        </div>
                    </div>
                    {/* Total Sales (Last Month) */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-md border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center transition-transform hover:scale-[1.025] hover:shadow-lg duration-150 min-h-[120px] sm:min-h-[140px]">
                        <div className="text-sm sm:text-base font-medium text-gray-500 dark:text-gray-300 mb-1 sm:mb-2 tracking-wide text-center">Total Sales (Last Month)</div>
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-green-600 dark:text-green-400 flex items-center justify-center gap-1 sm:gap-2">
                            <span className="text-xl sm:text-2xl lg:text-3xl">₱</span>{loading ? <span className="animate-pulse">...</span> : (monthSales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                    {/* Today's Money */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-md border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center transition-transform hover:scale-[1.025] hover:shadow-lg duration-150 min-h-[120px] sm:min-h-[140px]">
                        <div className="text-sm sm:text-base font-medium text-gray-500 dark:text-gray-300 mb-1 sm:mb-2 tracking-wide text-center">Today's Money</div>
                        <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1 sm:gap-2">
                            <span className="text-xl sm:text-2xl lg:text-3xl">₱</span>{loading ? <span className="animate-pulse">...</span> : (todaySales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>
                {/* Top Selling Products & Upcoming Deliveries Side by Side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6 lg:mb-8">
                    {/* Top Selling Products Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow border border-gray-100 dark:border-gray-700">
                        <div className="text-base sm:text-lg font-bold mb-3 sm:mb-4">Top Selling Products</div>
                        {loading ? (
                            <div className="text-gray-500 text-sm text-center py-8">Loading...</div>
                        ) : weekStats && weekStats.topProduct ? (
                            <ul className="divide-y divide-gray-200">
                                {[weekStats.topProduct, ...weekStats.products].slice(0, 5).map((p, idx) => (
                                    <li key={p.name || idx} className="flex justify-between py-2 sm:py-3">
                                        <span className="font-medium text-gray-700 dark:text-gray-200 text-sm sm:text-base truncate pr-2">{idx + 1}. {p.name || 'Unknown Product'}</span>
                                        <span className="font-bold text-indigo-700 dark:text-indigo-400 text-sm sm:text-base flex-shrink-0">{p.qty || 0}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-gray-400 text-base text-center py-8">No top selling products this week.</div>
                        )}
                    </div>
                    {/* Upcoming Deliveries Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow border border-gray-100 dark:border-gray-700">
                        <div className="text-base sm:text-lg font-bold mb-3 sm:mb-4">Upcoming Deliveries</div>
                        {loading ? (
                            <div className="text-gray-500 text-sm text-center py-8">Loading...</div>
                        ) : upcomingDeliveries.length === 0 ? (
                            <div className="text-gray-400 text-base text-center py-8">No upcoming deliveries.</div>
                        ) : (
                            <ul className="space-y-4">
                                {upcomingDeliveries.map((delivery, idx) => (
                                    <li key={delivery.id || idx} className="flex items-start">
                                        {/* Time */}
                                        <div className="w-16 sm:w-20 flex-shrink-0 text-right pr-2 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300">
                                            {delivery.time || 'N/A'}
                                        </div>
                                        {/* Timeline indicator */}
                                        <div className="flex flex-col items-center mr-2 sm:mr-3">
                                            <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full border-2 ${delivery.status === 'delivered' ? 'border-green-400 bg-green-100' : delivery.status === 'pending' ? 'border-blue-400 bg-blue-100' : 'border-yellow-400 bg-yellow-100'}`}></span>
                                            {idx !== upcomingDeliveries.length - 1 && <span className="w-px h-6 sm:h-8 bg-gray-300"></span>}
                                        </div>
                                        {/* Details */}
                                        <div className="flex-1 text-xs sm:text-sm">
                                            <span className="font-semibold">{delivery.title || 'Delivery Scheduled'}</span>
                                            {delivery.details && <div className="text-gray-500">{delivery.details}</div>}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                {/* Bottom Cards Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4">
                    {/* Low Stock Alerts */}
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 rounded-xl shadow p-3 sm:p-5 flex flex-col min-h-[200px] sm:min-h-[240px]">
                        <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle className="text-yellow-700 w-4 h-4" />
                            <span className="font-semibold text-yellow-800 text-sm sm:text-base">Low Stock Alerts</span>
                            <span className="ml-2 rounded-full bg-yellow-200 text-yellow-800 font-bold px-2 py-0.5 text-sm sm:text-base">{loading ? '...' : lowStock.length}</span>
                        </div>
                        {loading ? (
                            <div className="text-gray-500 mt-2 text-sm">Loading...</div>
                        ) : lowStock.length === 0 ? (
                            <div className="text-gray-500 mt-2 text-sm">No low stock alerts.</div>
                        ) : (
                            <div className="mt-1 text-xs text-yellow-900 w-full">
                                {lowStock.map((p: any, idx: number) => (
                                    <div key={p.id || idx} className="mb-1">
                                        <span className="font-medium">{p.name || 'Unknown Product'}</span> <span className="font-semibold">({p.stock || 0})</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* Dead Stocks */}
                    <div className="bg-red-50 border-l-4 border-red-400 rounded-xl shadow p-3 sm:p-5 flex flex-col min-h-[200px] sm:min-h-[240px]">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xl sm:text-2xl text-red-700 font-bold">&#8212;</span>
                            <span className="font-semibold text-red-800 text-sm sm:text-base">Dead Stocks</span>
                            <span className="ml-2 rounded-full bg-red-200 text-red-800 font-bold px-2 py-0.5 text-sm sm:text-base">{loading ? '...' : deadStock.length}</span>
                        </div>
                        <div className="text-xs sm:text-sm text-red-700 mb-2">No sales in 7+ days</div>
                        {loading ? (
                            <div className="text-gray-500 mt-2 text-sm">Loading...</div>
                        ) : deadStock.length === 0 ? (
                            <div className="text-gray-500 mt-2 text-sm">No dead stocks.</div>
                        ) : (
                            <div className="flex flex-col gap-2 w-full">
                                {deadStock.map((p: any, idx: number) => (
                                    <div key={p.sku || idx} className="rounded-lg bg-red-100 p-2 sm:p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <div className="font-semibold text-red-800 text-sm sm:text-base">{p.product || 'Unknown Product'}</div>
                                            <div className="text-xs text-red-700">SKU: {p.sku || 'N/A'}</div>
                                        </div>
                                        <div className="flex flex-col items-end sm:items-center sm:flex-row sm:gap-4 mt-2 sm:mt-0">
                                            <div className="font-bold text-base sm:text-lg text-red-700">{p.qty || 0} <span className="font-normal text-sm sm:text-base">in stock</span></div>
                                            <div className="text-xs text-red-700">₱{Number(p.price || 0).toFixed(2)}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* Weekly Stats */}
                    <div className="bg-indigo-50 border-l-4 border-indigo-400 rounded-xl shadow p-3 sm:p-5 flex flex-col min-h-[200px] sm:min-h-[240px]">
                        <div className="flex items-center gap-2 mb-1">
                            <BarChart2 className="text-indigo-700 w-4 h-4" />
                            <span className="font-semibold text-indigo-800 text-sm sm:text-base">Weekly Stats</span>
                        </div>
                        {loading ? (
                            <div className="text-gray-500 mt-2 text-sm">Loading...</div>
                        ) : (
                            <>
                                <div className="text-xs sm:text-sm text-indigo-700 mb-2">Total Sales: <span className="font-bold">₱{(weekStats.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                                <div className="text-xs sm:text-sm text-indigo-700 mb-2">Top Product: <span className="font-bold">{weekStats.topProduct ? `${weekStats.topProduct.name || 'Unknown Product'} (${weekStats.topProduct.qty || 0})` : 'N/A'}</span></div>
                                <div className="text-xs text-indigo-700 font-semibold mb-1">Other Products Sold:</div>
                                {weekStats.products.length === 0 ? (
                                    <div className="text-gray-500 text-xs">No other products sold this week.</div>
                                ) : (
                                    <ul className="list-disc pl-4">
                                                                        {weekStats.products.map((p, idx) => (
                                    <li key={p.name || idx} className="text-xs">{p.name || 'Unknown Product'} <span className="font-semibold">({p.qty || 0})</span></li>
                                ))}
                                    </ul>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
