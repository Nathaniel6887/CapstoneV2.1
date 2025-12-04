import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertTriangle, BarChart2, Truck, DollarSign, TrendingUp, Package, Clock, LoaderCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
    const [showAllDeadStock, setShowAllDeadStock] = useState(false);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            axios.get('/user/my-sales-data?range=month'),
            axios.get('/user/my-sales-data?range=week'),
            axios.get('/user/my-sales-data?range=day'),
            axios.get('/user/orders/incoming').catch(() => ({ data: [] })),
            axios.get('/user/products/low-stock?threshold=10').catch(() => ({ data: [] })),
            axios.get('/user/products/dead-stock').catch(() => ({ data: [] })),
        ]).then(([monthRes, weekRes, todayRes, incomingRes, lowStockRes, deadStockRes]) => {
            setMonthSales((monthRes.data || []).reduce((sum: number, sale: any) => sum + (parseFloat(sale.total) || 0), 0));
            setTodaySales((todayRes.data || []).reduce((sum: number, sale: any) => sum + (parseFloat(sale.total) || 0), 0));
            setIncomingDelivery(Array.isArray(incomingRes.data) ? incomingRes.data.length : null);
            setUpcomingDeliveries(Array.isArray(incomingRes.data) ? incomingRes.data : []);
            // Use low stock from API endpoint
            const lowStockItems = (lowStockRes.data || []).map((p: any) => ({
                name: p.product,
                sku: p.sku,
                stock: p.qty
            }));
            setLowStock(lowStockItems);
            
            // Use dead stock from API endpoint (products that haven't been sold in 7+ days)
            const deadStockItems = (deadStockRes.data || []).map((p: any) => ({
                sku: p.sku,
                product: p.product,
                qty: p.qty,
                price: p.price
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
            <div className="space-y-6 p-4 lg:p-6">
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    {/* Incoming Delivery */}
                    <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Incoming Delivery</CardTitle>
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                    <Truck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl lg:text-4xl font-bold text-blue-600 dark:text-blue-400">
                                {loading ? (
                                    <LoaderCircle className="h-8 w-8 animate-spin" />
                                ) : (
                                    incomingDelivery !== null ? incomingDelivery : 'N/A'
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    {/* Total Sales (Last Month) */}
                    <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales (Last Month)</CardTitle>
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                                    <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl lg:text-4xl font-bold text-green-600 dark:text-green-400">
                                {loading ? (
                                    <LoaderCircle className="h-8 w-8 animate-spin" />
                                ) : (
                                    <>₱{(monthSales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    {/* Today's Money */}
                    <Card className="border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Today's Money</CardTitle>
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                    <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl lg:text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                                {loading ? (
                                    <LoaderCircle className="h-8 w-8 animate-spin" />
                                ) : (
                                    <>₱{(todaySales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                {/* Top Selling Products & Upcoming Deliveries Side by Side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                    {/* Top Selling Products Card */}
                    <Card className="shadow-sm">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-primary" />
                                <CardTitle>Top Selling Products</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-8">
                                    <LoaderCircle className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : weekStats && weekStats.topProduct ? (
                                <ul className="space-y-2">
                                    {[weekStats.topProduct, ...weekStats.products].slice(0, 5).map((p, idx) => (
                                        <li key={p.name || idx} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <Badge variant="secondary" className="w-6 h-6 flex items-center justify-center p-0 text-xs">
                                                    {idx + 1}
                                                </Badge>
                                                <span className="font-medium text-sm truncate">{p.name || 'Unknown Product'}</span>
                                            </div>
                                            <Badge variant="outline" className="font-semibold">{p.qty || 0} sold</Badge>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">No top selling products this week.</div>
                            )}
                        </CardContent>
                    </Card>
                    {/* Upcoming Deliveries Card */}
                    <Card className="shadow-sm">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                <CardTitle>Upcoming Deliveries</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-8">
                                    <LoaderCircle className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : upcomingDeliveries.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">No upcoming deliveries.</div>
                            ) : (
                                <ul className="space-y-4">
                                    {upcomingDeliveries.map((delivery: any, idx) => {
                                        // Format the expected delivery date
                                        const expectedDate = delivery.expected_delivery_date 
                                            ? new Date(delivery.expected_delivery_date).toLocaleDateString('en-US', { 
                                                month: 'short', 
                                                day: 'numeric', 
                                                year: 'numeric' 
                                            })
                                            : null;
                                        
                                        // Format the order date
                                        const orderDate = delivery.order_date 
                                            ? new Date(delivery.order_date).toLocaleDateString('en-US', { 
                                                month: 'short', 
                                                day: 'numeric', 
                                                year: 'numeric' 
                                            })
                                            : null;
                                        
                                        // Get delivery title from order number or product name
                                        const deliveryTitle = delivery.order_number 
                                            ? `Order ${delivery.order_number}` 
                                            : delivery.product_name || delivery.title || 'Delivery Scheduled';
                                        
                                        // Get delivery details
                                        const deliveryDetails = delivery.product_name 
                                            ? `${delivery.product_name}${delivery.quantity ? ` (Qty: ${delivery.quantity})` : ''}`
                                            : delivery.details || '';
                                        
                                        return (
                                            <li key={delivery.id || delivery.order_number || idx} className="flex items-start gap-3">
                                                <div className="flex flex-col items-center pt-0.5">
                                                    <div className={`w-2 h-2 rounded-full ${
                                                        delivery.status === 'arrived' || delivery.status === 'delivered' ? 'bg-green-500' : 
                                                        delivery.status === 'pending' ? 'bg-blue-500' : 
                                                        delivery.status === 'shipped' ? 'bg-purple-500' :
                                                        'bg-yellow-500'
                                                    }`}></div>
                                                    {idx !== upcomingDeliveries.length - 1 && (
                                                        <div className="w-px h-8 bg-border mt-1"></div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-medium text-sm">{deliveryTitle}</p>
                                                            {deliveryDetails && (
                                                                <p className="text-xs text-muted-foreground mt-1">{deliveryDetails}</p>
                                                            )}
                                                            {orderDate && (
                                                                <p className="text-xs text-muted-foreground mt-0.5">Ordered: {orderDate}</p>
                                                            )}
                                                        </div>
                                                        <div className="text-right">
                                                            {expectedDate && (
                                                                <span className="text-xs font-semibold text-primary whitespace-nowrap block">
                                                                    {expectedDate}
                                                                </span>
                                                            )}
                                                            {delivery.status && (
                                                                <Badge 
                                                                    variant="outline" 
                                                                    className={`text-xs mt-1 ${
                                                                        delivery.status === 'arrived' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                                                        delivery.status === 'shipped' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                                                                        delivery.status === 'pending' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                                                                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                                    }`}
                                                                >
                                                                    {delivery.status.charAt(0).toUpperCase() + delivery.status.slice(1)}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
                {/* Bottom Cards Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    {/* Low Stock Alerts */}
                    <Card className="border-l-4 border-l-yellow-500 shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                    <CardTitle className="text-base">Low Stock Alerts</CardTitle>
                                </div>
                                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                                    {loading ? '...' : lowStock.length}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-4">
                                    <LoaderCircle className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                            ) : lowStock.length === 0 ? (
                                <div className="text-center py-4 text-muted-foreground text-sm">No low stock alerts.</div>
                            ) : (
                                <ul className="space-y-2">
                                    {lowStock.map((p: any, idx: number) => (
                                        <li key={p.id || p.sku || idx} className="flex items-center justify-between py-2 px-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/10">
                                            <div className="flex-1 min-w-0">
                                                <span className="font-medium text-sm block truncate">{p.name || 'Unknown Product'}</span>
                                                {p.sku && (
                                                    <span className="text-xs text-muted-foreground">SKU: {p.sku}</span>
                                                )}
                                            </div>
                                            <Badge variant="outline" className="bg-yellow-100 dark:bg-yellow-900/30 ml-2 shrink-0">
                                                {p.stock || 0} left
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                    {/* Dead Stocks */}
                    <Card className="border-l-4 border-l-red-500 shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Package className="h-5 w-5 text-red-600 dark:text-red-400" />
                                    <CardTitle className="text-base">Dead Stocks</CardTitle>
                                </div>
                                <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                                    {loading ? '...' : deadStock.length}
                                </Badge>
                            </div>
                            <CardDescription className="text-xs">No sales in 7+ days</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-4">
                                    <LoaderCircle className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                            ) : deadStock.length === 0 ? (
                                <div className="text-center py-4 text-muted-foreground text-sm">No dead stocks.</div>
                            ) : (
                                <>
                                    <ul className="space-y-2">
                                        {(showAllDeadStock ? deadStock : deadStock.slice(0, 5)).map((p: any, idx: number) => (
                                            <li key={p.sku || idx} className="rounded-lg bg-red-50 dark:bg-red-900/10 p-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-semibold text-sm text-red-900 dark:text-red-100 truncate">{p.product || 'Unknown Product'}</p>
                                                        <p className="text-xs text-red-700 dark:text-red-300">SKU: {p.sku || 'N/A'}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-sm text-red-700 dark:text-red-300">{p.qty || 0} in stock</p>
                                                        <p className="text-xs text-red-600 dark:text-red-400">₱{Number(p.price || 0).toFixed(2)}</p>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    {deadStock.length > 5 && (
                                        <button
                                            onClick={() => setShowAllDeadStock(!showAllDeadStock)}
                                            className="mt-3 text-xs text-red-700 dark:text-red-300 hover:underline font-medium"
                                        >
                                            {showAllDeadStock ? 'Show less' : `Show all (${deadStock.length})`}
                                        </button>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                    {/* Weekly Stats */}
                    <Card className="border-l-4 border-l-indigo-500 shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                                <BarChart2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                                <CardTitle className="text-base">Weekly Stats</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex items-center justify-center py-4">
                                    <LoaderCircle className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Total Sales</p>
                                        <p className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                                            ₱{(weekStats.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Top Product</p>
                                        <p className="text-sm font-semibold">
                                            {weekStats.topProduct ? `${weekStats.topProduct.name || 'Unknown Product'} (${weekStats.topProduct.qty || 0})` : 'N/A'}
                                        </p>
                                    </div>
                                    {weekStats.products.length > 0 && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-2">Other Products Sold</p>
                                            <ul className="space-y-1">
                                                {weekStats.products.map((p, idx) => (
                                                    <li key={p.name || idx} className="text-xs flex items-center justify-between">
                                                        <span className="truncate">{p.name || 'Unknown Product'}</span>
                                                        <Badge variant="outline" className="ml-2 text-xs">{p.qty || 0}</Badge>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
