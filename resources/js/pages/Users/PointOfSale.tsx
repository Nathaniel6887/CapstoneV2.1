import React, { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import axios from 'axios';
import { useAppearance } from '@/hooks/use-appearance';

const breadcrumbs = [
  { title: 'Dashboard', href: '/user/dashboard' },
  { title: 'Point of Sale', href: '/user/pos' },
];

interface Product {
  id: number;
  name: string;
  sku: string;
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

  // Fetch products for POS
  const fetchProducts = () => {
    axios.get('/user/products/list').then(response => {
      setProducts(response.data || []);
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleProductSelection = (productId: number, isSelected: boolean) => {
    if (isSelected) {
      const product = products.find(p => p.id === productId);
      if (product) {
        // Prevent selecting items that are out of stock
        if (!product.stock || product.stock <= 0) {
          alert(`Insufficient stock for "${product.name}"`);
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
      alert(`Only ${maxStock} in stock for "${product?.name ?? 'this product'}"`);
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
          alert(`Insufficient stock for "${sel.product.name}". Available: ${latest?.stock ?? 0}`);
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
      alert('Sale processed successfully!');
      setSelectedProducts([]);
      fetchProducts(); // Refresh product list after sale
    } catch (error) {
      alert('Error processing sale');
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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Point of Sale" />
      <div className="p-2 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
          <h1 className="text-xl sm:text-2xl font-bold dark:text-white">Point of Sale</h1>
          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-300">
            {new Date().toLocaleDateString()} - {new Date().toLocaleTimeString()}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Product Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
            <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 dark:text-white">Select Products</h2>
            
            <div className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 overflow-y-auto">
              {products.map(product => (
                <div key={product.id} className="border rounded-lg p-3 sm:p-4 dark:border-gray-700">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <Checkbox
                      checked={isProductSelected(product.id)}
                      onCheckedChange={(checked) => 
                        handleProductSelection(product.id, checked as boolean)
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium dark:text-white text-sm sm:text-base truncate">{product.name}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">SKU: {product.sku}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Stock: {product.stock}</div>
                      <div className="font-semibold text-green-600 text-sm sm:text-base">₱{product.selling_price}</div>
                    </div>
                  </div>
                  
                  {isProductSelected(product.id) && (
                    <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2">
                      <Label htmlFor={`qty-${product.id}`} className="text-xs sm:text-sm dark:text-white">Quantity:</Label>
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
                        className="w-20 sm:w-24"
                      />
                      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                        Total: ₱{(getSelectedProduct(product.id)?.total || product.selling_price).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4 lg:p-6">
            <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 dark:text-white">Current Sale</h2>
            
            {selectedProducts.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-300 py-6 sm:py-8">
                No items selected
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {selectedProducts.map((item) => (
                  <div key={item.product.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-700 rounded gap-2 sm:gap-0">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium dark:text-white text-sm sm:text-base truncate">{item.product.name}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                        {item.quantity} x ₱{item.product.selling_price}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2">
                      <span className="font-semibold text-sm sm:text-base">₱{item.total.toFixed(2)}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-xs px-2 py-1 sm:px-3 sm:py-2"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="border-t dark:border-gray-700 pt-3 sm:pt-4">
                  <div className="flex justify-between items-center text-base sm:text-lg font-semibold">
                    <span>Total:</span>
                    <span>₱{getTotal().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <Button 
                  onClick={processSale} 
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-sm sm:text-base py-2 sm:py-3"
                >
                  {loading ? 'Processing...' : 'Complete Sale'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
} 