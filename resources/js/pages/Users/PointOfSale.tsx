import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Search, ShoppingCart, X, Package, LoaderCircle, CheckCircle2, AlertTriangle, Camera } from 'lucide-react';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';
import { Html5Qrcode } from 'html5-qrcode';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'Point of Sale', href: '/user/pos' },
];

interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string | null;
  selling_price: number;
  stock: number;
}

interface SelectedProduct {
  product: Product;
  quantity: number;
  total: number;
}

export default function PointOfSale() {
  // Automatically follow system appearance
  useAppearance();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [quantityInputs, setQuantityInputs] = useState<Record<number, string>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [saleSuccess, setSaleSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const [scannerRunning, setScannerRunning] = useState(false);

  // Fetch products for POS
  const fetchProducts = () => {
    axios.get('/user/products/list').then(response => {
      setProducts(response.data || []);
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (scanner && scannerRunning) {
        try {
          // Use Promise.resolve to handle both sync and async errors
          Promise.resolve(scanner.stop()).catch((err: any) => {
            // Ignore errors if scanner is not running
            const errorMsg = err?.message || err?.toString() || '';
            if (!errorMsg.includes('not running') && 
                !errorMsg.includes('not started') && 
                !errorMsg.includes('not paused')) {
              console.warn('Error stopping scanner on cleanup:', err);
            }
          });
        } catch (err: any) {
          // Handle synchronous errors
          const errorMsg = err?.message || err?.toString() || '';
          if (!errorMsg.includes('not running') && 
              !errorMsg.includes('not started') && 
              !errorMsg.includes('not paused')) {
            console.warn('Error stopping scanner on cleanup (sync):', err);
          }
        }
        try {
          scanner.clear();
        } catch {
          // Ignore clear errors
        }
      }
    };
  }, [scanner, scannerRunning]);

  const startScanner = async () => {
    let html5QrCode: Html5Qrcode | null = null;
    
    try {
      // First set scanning to true so the DOM element is rendered
      setIsScanning(true);
      
      // Wait for the DOM element to be available
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const elementId = 'reader';
      const element = document.getElementById(elementId);
      
      if (!element) {
        setErrorMessage('Scanner element not found. Please try again.');
        setIsScanning(false);
        setScannerRunning(false);
        setTimeout(() => setErrorMessage(null), 5000);
        return;
      }

      html5QrCode = new Html5Qrcode(elementId);
      setScanner(html5QrCode);

      // Calculate responsive qrbox size for mobile
      const isMobile = window.innerWidth < 768;
      const qrboxSize = isMobile ? Math.min(window.innerWidth * 0.8, 300) : 250;

      // Try facingMode first (works better on mobile)
      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: qrboxSize, height: qrboxSize },
            aspectRatio: 1.0,
            disableFlip: false,
          },
          (decodedText: string) => {
            handleBarcodeScan(decodedText);
          },
          (_errorMessage: string) => {
            // Ignore scanning errors (they're frequent during scanning)
          }
        );
        // Scanner successfully started
        setScannerRunning(true);
      } catch (facingModeError: any) {
        // If facingMode fails, try to enumerate cameras
        console.log('facingMode failed, trying camera enumeration:', facingModeError);
        
        try {
          const cameras = await Html5Qrcode.getCameras();
          
          if (cameras && cameras.length > 0) {
            // Prefer back camera on mobile
            const backCamera = cameras.find(cam => 
              cam.label.toLowerCase().includes('back') || 
              cam.label.toLowerCase().includes('rear') ||
              cam.label.toLowerCase().includes('environment')
            );
            const cameraId = backCamera?.id || cameras[0].id;
            
            await html5QrCode.start(
              cameraId,
              {
                fps: 10,
                qrbox: { width: qrboxSize, height: qrboxSize },
                aspectRatio: 1.0,
                disableFlip: false,
              },
              (decodedText: string) => {
                handleBarcodeScan(decodedText);
              },
              (_errorMessage: string) => {
                // Ignore scanning errors
              }
            );
            // Scanner successfully started
            setScannerRunning(true);
          } else {
            // Clean up scanner object before throwing
            try {
              await html5QrCode.clear();
            } catch {
              // Ignore clear errors
            }
            throw new Error('No cameras found');
          }
        } catch (enumError: any) {
          // Clean up scanner object before throwing
          try {
            await html5QrCode.clear();
          } catch {
            // Ignore clear errors
          }
          // If both methods fail, throw the original error
          throw facingModeError;
        }
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      let errorMsg = 'Failed to start camera. ';
      
      const errorString = err?.message || err?.toString() || '';
      
      if (errorString.includes('Permission') || errorString.includes('NotAllowedError')) {
        errorMsg += 'Camera access denied. Please check your browser settings and allow camera access for this site.';
      } else if (errorString.includes('NotFoundError') || errorString.includes('No camera')) {
        errorMsg += 'No camera found. Please ensure your device has a camera and it\'s not being used by another app.';
      } else if (errorString.includes('NotReadableError') || errorString.includes('could not start')) {
        errorMsg += 'Camera is being used by another application. Please close other apps using the camera and try again.';
      } else if (errorString.includes('OverconstrainedError')) {
        errorMsg += 'Camera constraints not supported. Please try refreshing the page.';
      } else if (errorString.includes('streaming not supported') || errorString.includes('not supported by the browser')) {
        const currentHost = location.hostname;
        const currentPort = location.port || '8000';
        
        // Check if we can detect the actual IP
        errorMsg = `Camera requires HTTPS or localhost. Current: ${currentHost}:${currentPort}\n\n` +
          `Solutions:\n` +
          `1. Use localhost:${currentPort} (if on same device)\n` +
          `2. Use 127.0.0.1:${currentPort}\n` +
          `3. Find your computer's IP and use: http://[YOUR_IP]:${currentPort}\n` +
          `   (Note: May still require HTTPS on some browsers)\n` +
          `4. Set up HTTPS/SSL for your domain`;
      } else {
        errorMsg += `Error: ${errorString}. Please ensure you're using HTTPS or localhost and have granted camera permissions.`;
      }
      
      // Clean up scanner object if it was created but failed to start
      if (html5QrCode) {
        try {
          await html5QrCode.clear();
        } catch {
          // Ignore clear errors
        }
      }
      
      setErrorMessage(errorMsg);
      setIsScanning(false);
      setScannerRunning(false);
      setScanner(null);
      setTimeout(() => setErrorMessage(null), 8000);
    }
  };

  const stopScanner = async () => {
    if (scanner && scannerRunning) {
      try {
        // Only try to stop if we know the scanner is running
        // The library throws an error if we try to stop a non-running scanner
        // Use Promise.resolve to handle both sync and async errors
        await Promise.resolve(scanner.stop());
      } catch (err: any) {
        // Ignore errors if scanner is not running or already stopped
        const errorMsg = err?.message || err?.toString() || '';
        if (!errorMsg.includes('not running') && 
            !errorMsg.includes('not started') && 
            !errorMsg.includes('not paused')) {
          console.warn('Error stopping scanner:', err);
        }
        // Silently ignore "not running" errors
      }
      
      try {
        // clear() might also throw synchronously
        await Promise.resolve(scanner.clear());
      } catch (err) {
        // Ignore clear errors
      }
      
      setScannerRunning(false);
      setScanner(null);
      setIsScanning(false);
    } else {
      // If no scanner or scanner not running, just reset the state
      setScannerRunning(false);
      setIsScanning(false);
      if (scanner) {
        setScanner(null);
      }
    }
  };

  const handleProductSelection = (productId: number, isSelected: boolean) => {
    if (isSelected) {
      const product = products.find(p => p.id === productId);
      if (product) {
        // Prevent selecting items that are out of stock
        if (!product.stock || product.stock <= 0) {
          setErrorMessage(`Insufficient stock for "${product.name}"`);
          setTimeout(() => setErrorMessage(null), 5000);
          return;
        }
        setSelectedProducts(prev => {
          // Only add if not already selected
          if (prev.some(item => item.product.id === productId)) return prev;
          const price = parseFloat(product.selling_price.toString());
          return [...prev, {
            product,
            quantity: 1,
            total: price
          }];
        });
        setQuantityInputs(prev => ({ ...prev, [productId]: '1' }));
      }
    } else {
      setSelectedProducts(prev => prev.filter(item => item.product.id !== productId));
      setQuantityInputs(prev => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
    }
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setSelectedProducts(prev => prev.filter(item => item.product.id !== productId));
      return;
    }

    const product = products.find(p => p.id === productId);
    const maxStock = product ? product.stock : undefined;

    // Cap quantity to available stock and notify if exceeded
    let adjustedQuantity = quantity;
    if (typeof maxStock === 'number' && quantity > maxStock) {
      adjustedQuantity = maxStock;
      setErrorMessage(`Only ${maxStock} in stock for "${product?.name ?? 'this product'}"`);
      setTimeout(() => setErrorMessage(null), 5000);
      if (adjustedQuantity <= 0) {
        // If stock is zero, remove from selection
        setSelectedProducts(prev => prev.filter(it => it.product.id !== productId));
        return;
      }
    }

    setSelectedProducts(prev => prev.map(item => {
      if (item.product.id === productId) {
        const price = parseFloat(item.product.selling_price.toString());
        return {
          ...item,
          quantity: adjustedQuantity,
          total: price * adjustedQuantity
        };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setSelectedProducts(prev => prev.filter(item => item.product.id !== productId));
  };

  const getTotal = () => {
    return selectedProducts.reduce((sum, item) => {
      const itemTotal = parseFloat(item.total.toString());
      return sum + itemTotal;
    }, 0);
  };

  const processSale = async () => {
    if (selectedProducts.length === 0) return;
    
    setLoading(true);
    try {
      // Final validation to prevent insufficient stock from proceeding
      for (const sel of selectedProducts) {
        const latest = products.find(p => p.id === sel.product.id);
        if (!latest || latest.stock <= 0 || sel.quantity > latest.stock) {
          setErrorMessage(`Insufficient stock for "${sel.product.name}". Available: ${latest?.stock ?? 0}`);
          setTimeout(() => setErrorMessage(null), 5000);
          setLoading(false);
          return;
        }
      }

      const items = selectedProducts.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.selling_price,
      }));

      await axios.post('/user/sales', { items });
      setSelectedProducts([]);
      setQuantityInputs({});
      fetchProducts(); // Refresh product list after sale
      handleSuccessfulSale();
    } catch (error) {
      setErrorMessage('Error processing sale. Please try again.');
      setTimeout(() => setErrorMessage(null), 5000);
    } finally {
      setLoading(false);
    }
  };

  const isProductSelected = (productId: number) => {
    return selectedProducts.some(item => item.product.id === productId);
  };

  const getSelectedProduct = (productId: number) => {
    return selectedProducts.find(item => item.product.id === productId);
  };

  const handleBarcodeScan = (barcode: string) => {
    // Find product by barcode or SKU
    const product = products.find(
      p => p.barcode === barcode || p.sku === barcode
    );

    if (!product) {
      setErrorMessage(`Product not found for barcode: ${barcode}`);
      setTimeout(() => setErrorMessage(null), 5000);
      stopScanner();
      return;
    }

    // Check stock
    if (!product.stock || product.stock <= 0) {
      setErrorMessage(`Insufficient stock for "${product.name}"`);
      setTimeout(() => setErrorMessage(null), 5000);
      stopScanner();
      return;
    }

    // Add product to cart if not already selected
    if (!isProductSelected(product.id)) {
      handleProductSelection(product.id, true);
    } else {
      // If already selected, increase quantity by 1
      const selected = getSelectedProduct(product.id);
      if (selected) {
        const newQuantity = Math.min(selected.quantity + 1, product.stock);
        updateQuantity(product.id, newQuantity);
      }
    }

    // Stop scanner after successful scan
    stopScanner();
  };

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSuccessfulSale = () => {
    setSaleSuccess(true);
    setTimeout(() => {
      setSaleSuccess(false);
    }, 3000);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Point of Sale" />
      <div className="space-y-6 p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Point of Sale</h1>
            <p className="text-sm text-muted-foreground mt-1">
            {new Date().toLocaleDateString()} - {new Date().toLocaleTimeString()}
            </p>
          </div>
          <Badge variant="secondary" className="gap-2 px-3 py-1.5">
            <Package className="h-4 w-4" />
            {products.length} Products Available
          </Badge>
        </div>

        {/* Error Message Alert */}
        {errorMessage && (
          <Alert variant="destructive" className="animate-in slide-in-from-top-2">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>{errorMessage}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setErrorMessage(null)}
                className="h-6 w-6 p-0 -mt-1"
              >
                <X className="h-4 w-4" />
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Barcode Scanner Overlay */}
        {isScanning && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
            <div className="relative w-full max-w-md">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold dark:text-white">Scan Barcode</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={stopScanner}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Point your camera at a barcode to scan
                </p>
                <p className="text-xs text-muted-foreground">
                  If prompted, please allow camera access. Make sure you're using HTTPS or localhost.
                </p>
              </div>
              <div 
                id="reader" 
                className="w-full rounded-lg overflow-hidden bg-black"
                style={{ minHeight: '300px' }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Product Selection */}
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                <CardTitle>Select Products</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products by name or SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 h-11"
                  />
                </div>
                <Button
                  type="button"
                  variant={isScanning ? "destructive" : "outline"}
                  size="default"
                  onClick={isScanning ? stopScanner : startScanner}
                  className="h-11 px-4"
                >
                  <Camera className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{isScanning ? 'Stop' : 'Scan'}</span>
                </Button>
              </div>
              
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm ? 'No products found matching your search' : 'No products available'}
                  </div>
                ) : (
                  filteredProducts.map(product => {
                    const stockStatus = product.stock <= 0 ? 'out' : product.stock <= 5 ? 'low' : 'in';
                    const isSelected = isProductSelected(product.id);
                    
                    return (
                      <div 
                        key={product.id} 
                        className={`border rounded-lg p-4 transition-all ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-sm' 
                            : 'hover:border-primary/50 hover:shadow-sm'
                        } ${product.stock <= 0 ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) => 
                              handleProductSelection(product.id, checked as boolean)
                            }
                            disabled={product.stock <= 0}
                            className="mt-1"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm truncate">{product.name}</div>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-xs text-muted-foreground">SKU: {product.sku}</span>
                                  <Badge 
                                    variant={
                                      stockStatus === 'out' ? 'destructive' : 
                                      stockStatus === 'low' ? 'secondary' : 
                                      'outline'
                                    }
                                    className="text-xs"
                                  >
                                    Stock: {product.stock}
                                  </Badge>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-green-600 dark:text-green-400">
                                  ₱{Number(product.selling_price).toFixed(2)}
                                </div>
                              </div>
                            </div>
                            
                            {isSelected && (
                              <div className="mt-3 pt-3 border-t flex items-center gap-3">
                                <Label htmlFor={`qty-${product.id}`} className="text-xs font-medium">
                                  Quantity:
                                </Label>
                                <Input
                                  id={`qty-${product.id}`}
                                  type="number"
                                  min="1"
                                  max={product.stock}
                                  value={quantityInputs[product.id] ?? String(getSelectedProduct(product.id)?.quantity || 1)}
                                  onChange={e => {
                                    const raw = e.target.value;
                                    setQuantityInputs(prev => ({ ...prev, [product.id]: raw }));
                                    if (raw === '') return;
                                    const next = Number(raw);
                                    if (Number.isNaN(next)) return;
                                    updateQuantity(product.id, next);
                                  }}
                                  onBlur={e => {
                                    const raw = e.target.value;
                                    const fallback = getSelectedProduct(product.id)?.quantity || 1;
                                    const next = raw === '' ? fallback : Math.max(1, Number(raw));
                                    updateQuantity(product.id, next);
                                    setQuantityInputs(prev => ({ ...prev, [product.id]: String(next) }));
                                  }}
                                  className="w-20 h-9"
                                />
                                <div className="flex-1 text-right">
                                  <span className="text-xs text-muted-foreground">Subtotal: </span>
                                  <span className="font-semibold text-sm">
                                    ₱{(getSelectedProduct(product.id)?.total || Number(product.selling_price)).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cart */}
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <CardTitle>Current Sale</CardTitle>
                {selectedProducts.length > 0 && (
                  <Badge variant="secondary" className="ml-auto">
                    {selectedProducts.length} {selectedProducts.length === 1 ? 'item' : 'items'}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <ShoppingCart className="h-12 w-12 text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">No items selected</p>
                  <p className="text-xs text-muted-foreground mt-1">Select products to add to cart</p>
              </div>
            ) : (
                <>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {selectedProducts.map((item) => (
                      <div 
                        key={item.product.id} 
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border hover:bg-muted transition-colors"
                      >
                    <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{item.product.name}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {item.quantity} × ₱{Number(item.product.selling_price).toFixed(2)}
                            </span>
                      </div>
                    </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm">₱{item.total.toFixed(2)}</span>
                      <Button
                        size="sm"
                            variant="ghost"
                        onClick={() => removeFromCart(item.product.id)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                            <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                  </div>

                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-primary">
                        ₱{getTotal().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    <Button 
                      onClick={processSale}
                      disabled={loading}
                      size="lg"
                      className="w-full gap-2"
                    >
                      {loading ? (
                        <>
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Complete Sale
                        </>
                      )}
                </Button>

                    {saleSuccess && (
                      <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 p-3 border border-green-200 dark:border-green-800">
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <p className="text-sm font-medium text-green-700 dark:text-green-300">
                          Sale processed successfully!
                        </p>
              </div>
            )}
          </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
} 