<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\VoidLog;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Font;

class SaleController extends Controller
{
    // Create a sale (with price override support)
    public function store(Request $request)
    {
        $data = $request->validate([
            'items' => 'required|array',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric',
            'items.*.override_price' => 'nullable|numeric',
        ]);

        return DB::transaction(function () use ($data) {
            $total = 0;
            foreach ($data['items'] as $item) {
                $total += ($item['override_price'] ?? $item['price']) * $item['quantity'];
            }
            $sale = Sale::create([
                'user_id' => Auth::id(),
                'total' => $total,
                'status' => 'completed',
            ]);
            foreach ($data['items'] as $item) {
                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                    'override_price' => $item['override_price'] ?? null,
                    'total' => ($item['override_price'] ?? $item['price']) * $item['quantity'],
                ]);
            }
            return response()->json(['success' => true, 'sale_id' => $sale->id]);
        });
    }

    // Void a sale (with reason logging)
    public function void(Request $request, Sale $sale)
    {
        $data = $request->validate([
            'reason' => 'required|string',
        ]);
        if ($sale->status === 'voided') {
            return response()->json(['error' => 'Sale already voided'], 400);
        }
        $sale->update(['status' => 'voided', 'voided_at' => now()]);
        VoidLog::create([
            'sale_id' => $sale->id,
            'user_id' => Auth::id(),
            'reason' => $data['reason'],
        ]);
        return response()->json(['success' => true]);
    }

    // Supplier Spend Analysis
    public function supplierSpend()
    {
        $spend = Supplier::with(['products.saleItems.sale'])->get()->map(function ($supplier) {
            $total = 0;
            foreach ($supplier->products as $product) {
                foreach ($product->saleItems as $item) {
                    if ($item->sale && $item->sale->status === 'completed') {
                        $total += $item->total;
                    }
                }
            }
            return [
                'supplier' => $supplier->name,
                'total_spend' => $total,
            ];
        });
        return response()->json($spend);
    }

    // Stock Turnover Rate (per product)
    public function stockTurnover()
    {
        $products = Product::with('saleItems')->get()->map(function ($product) {
            $sold = $product->saleItems->sum('quantity');
            $turnover = $sold; // For simplicity, just total sold
            return [
                'product' => $product->name,
                'sku' => $product->sku,
                'turnover' => $turnover,
            ];
        });
        return response()->json($products);
    }

    // Profit Margins by Product/Supplier
    public function profitMargins()
    {
        $products = Product::with(['saleItems', 'supplier'])->get()->map(function ($product) {
            $revenue = $product->saleItems->sum(function ($item) {
                return $item->total;
            });
            $cost = $product->cost_price * $product->saleItems->sum('quantity');
            $profit = $revenue - $cost;
            $margin = $revenue > 0 ? round($profit / $revenue * 100, 2) : 0;
            return [
                'product' => $product->name,
                'supplier' => $product->supplier ? $product->supplier->name : null,
                'revenue' => $revenue,
                'cost' => $cost,
                'profit' => $profit,
                'margin_percent' => $margin,
            ];
        });
        return response()->json($products);
    }

    // Get all sales for dashboard (including voided sales)
    public function getAllSales()
    {
        $sales = Sale::with(['user', 'items.product', 'voidLog.user'])
            ->whereIn('status', ['completed', 'voided'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($sales);
    }

    // Get sales statistics for dashboard
    public function getSalesStats()
    {
        $totalSales = Sale::where('status', 'completed')->sum('total');
        $todaySales = Sale::where('status', 'completed')
            ->whereDate('created_at', today())
            ->sum('total');
        $thisWeekSales = Sale::where('status', 'completed')
            ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->sum('total');
        $thisMonthSales = Sale::where('status', 'completed')
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('total');
        
        return response()->json([
            'total_sales' => $totalSales,
            'today_sales' => $todaySales,
            'this_week_sales' => $thisWeekSales,
            'this_month_sales' => $thisMonthSales,
        ]);
    }

    // Export Supplier Spend Analysis to Excel
    public function exportSupplierSpend()
    {
        $spend = Supplier::with(['products.saleItems.sale'])->get()->map(function ($supplier) {
            $total = 0;
            foreach ($supplier->products as $product) {
                foreach ($product->saleItems as $item) {
                    if ($item->sale && $item->sale->status === 'completed') {
                        $total += $item->total;
                    }
                }
            }
            return [
                'supplier' => $supplier->name,
                'total_spend' => $total,
            ];
        });

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set title
        $sheet->setCellValue('A1', 'Supplier Spend Analysis Report');
        $sheet->mergeCells('A1:B1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        
        // Set headers
        $sheet->setCellValue('A3', 'Supplier');
        $sheet->setCellValue('B3', 'Total Spend (₱)');
        $sheet->getStyle('A3:B3')->getFont()->setBold(true);
        
        // Add data
        $row = 4;
        foreach ($spend as $item) {
            $sheet->setCellValue('A' . $row, $item['supplier']);
            $sheet->setCellValue('B' . $row, $item['total_spend']);
            $row++;
        }
        
        // Auto-size columns
        $sheet->getColumnDimension('A')->setAutoSize(true);
        $sheet->getColumnDimension('B')->setAutoSize(true);
        
        $writer = new Xlsx($spreadsheet);
        $filename = 'supplier_spend_analysis_' . date('Y-m-d_H-i-s') . '.xlsx';
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }

    // Export Stock Turnover Rate to Excel
    public function exportStockTurnover()
    {
        $products = Product::with('saleItems')->get()->map(function ($product) {
            $sold = $product->saleItems->sum('quantity');
            $turnover = $sold; // For simplicity, just total sold
            return [
                'product' => $product->name,
                'sku' => $product->sku,
                'turnover' => $turnover,
            ];
        });

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set title
        $sheet->setCellValue('A1', 'Stock Turnover Rate Report');
        $sheet->mergeCells('A1:C1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        
        // Set headers
        $sheet->setCellValue('A3', 'Product');
        $sheet->setCellValue('B3', 'SKU');
        $sheet->setCellValue('C3', 'Turnover Rate');
        $sheet->getStyle('A3:C3')->getFont()->setBold(true);
        
        // Add data
        $row = 4;
        foreach ($products as $item) {
            $sheet->setCellValue('A' . $row, $item['product']);
            $sheet->setCellValue('B' . $row, $item['sku']);
            $sheet->setCellValue('C' . $row, $item['turnover']);
            $row++;
        }
        
        // Auto-size columns
        $sheet->getColumnDimension('A')->setAutoSize(true);
        $sheet->getColumnDimension('B')->setAutoSize(true);
        $sheet->getColumnDimension('C')->setAutoSize(true);
        
        $writer = new Xlsx($spreadsheet);
        $filename = 'stock_turnover_rate_' . date('Y-m-d_H-i-s') . '.xlsx';
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }

    // Export Profit Margins to Excel
    public function exportProfitMargins()
    {
        $products = Product::with(['saleItems', 'supplier'])->get()->map(function ($product) {
            $revenue = $product->saleItems->sum(function ($item) {
                return $item->total;
            });
            $cost = $product->cost_price * $product->saleItems->sum('quantity');
            $profit = $revenue - $cost;
            $margin = $revenue > 0 ? round($profit / $revenue * 100, 2) : 0;
            return [
                'product' => $product->name,
                'supplier' => $product->supplier ? $product->supplier->name : null,
                'revenue' => $revenue,
                'cost' => $cost,
                'profit' => $profit,
                'margin_percent' => $margin,
            ];
        });

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set title
        $sheet->setCellValue('A1', 'Profit Margins Report');
        $sheet->mergeCells('A1:F1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        
        // Set headers
        $sheet->setCellValue('A3', 'Product');
        $sheet->setCellValue('B3', 'Supplier');
        $sheet->setCellValue('C3', 'Revenue (₱)');
        $sheet->setCellValue('D3', 'Cost (₱)');
        $sheet->setCellValue('E3', 'Profit (₱)');
        $sheet->setCellValue('F3', 'Margin (%)');
        $sheet->getStyle('A3:F3')->getFont()->setBold(true);
        
        // Add data
        $row = 4;
        foreach ($products as $item) {
            $sheet->setCellValue('A' . $row, $item['product']);
            $sheet->setCellValue('B' . $row, $item['supplier'] ?? 'No Supplier');
            $sheet->setCellValue('C' . $row, $item['revenue']);
            $sheet->setCellValue('D' . $row, $item['cost']);
            $sheet->setCellValue('E' . $row, $item['profit']);
            $sheet->setCellValue('F' . $row, $item['margin_percent']);
            $row++;
        }
        
        // Auto-size columns
        $sheet->getColumnDimension('A')->setAutoSize(true);
        $sheet->getColumnDimension('B')->setAutoSize(true);
        $sheet->getColumnDimension('C')->setAutoSize(true);
        $sheet->getColumnDimension('D')->setAutoSize(true);
        $sheet->getColumnDimension('E')->setAutoSize(true);
        $sheet->getColumnDimension('F')->setAutoSize(true);
        
        $writer = new Xlsx($spreadsheet);
        $filename = 'profit_margins_' . date('Y-m-d_H-i-s') . '.xlsx';
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }

    // Export Sales History to Excel
    public function exportSalesHistory()
    {
        $sales = Sale::with(['user', 'items.product'])
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set title
        $sheet->setCellValue('A1', 'Sales History Report');
        $sheet->mergeCells('A1:H1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        
        // Set headers
        $sheet->setCellValue('A3', 'Sale ID');
        $sheet->setCellValue('B3', 'Date');
        $sheet->setCellValue('C3', 'Cashier');
        $sheet->setCellValue('D3', 'Items');
        $sheet->setCellValue('E3', 'Total Amount (₱)');
        $sheet->setCellValue('F3', 'Status');
        $sheet->setCellValue('G3', 'Items Details');
        $sheet->setCellValue('H3', 'Created At');
        $sheet->getStyle('A3:H3')->getFont()->setBold(true);
        
        // Add data
        $row = 4;
        foreach ($sales as $sale) {
            $itemsDetails = $sale->items->map(function ($item) {
                $productName = $item->product ? $item->product->name : 'Unknown Product';
                $overrideText = $item->override_price ? " (Override: ₱{$item->override_price})" : "";
                return "{$productName} x{$item->quantity} @₱{$item->price}{$overrideText}";
            })->join('; ');
            
            $sheet->setCellValue('A' . $row, $sale->id);
            $sheet->setCellValue('B' . $row, $sale->created_at->format('M d, Y'));
            $sheet->setCellValue('C' . $row, $sale->user ? $sale->user->name : 'Unknown');
            $sheet->setCellValue('D' . $row, $sale->items->count());
            $sheet->setCellValue('E' . $row, $sale->total);
            $sheet->setCellValue('F' . $row, ucfirst($sale->status));
            $sheet->setCellValue('G' . $row, $itemsDetails);
            $sheet->setCellValue('H' . $row, $sale->created_at->format('Y-m-d H:i:s'));
            $row++;
        }
        
        // Auto-size columns
        $sheet->getColumnDimension('A')->setAutoSize(true);
        $sheet->getColumnDimension('B')->setAutoSize(true);
        $sheet->getColumnDimension('C')->setAutoSize(true);
        $sheet->getColumnDimension('D')->setAutoSize(true);
        $sheet->getColumnDimension('E')->setAutoSize(true);
        $sheet->getColumnDimension('F')->setAutoSize(true);
        $sheet->getColumnDimension('G')->setAutoSize(true);
        $sheet->getColumnDimension('H')->setAutoSize(true);
        
        $writer = new Xlsx($spreadsheet);
        $filename = 'sales_history_' . date('Y-m-d_H-i-s') . '.xlsx';
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }
}
