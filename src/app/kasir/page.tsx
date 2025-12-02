'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/badge';
import { Receipt as ReceiptComponent } from '@/components/kasir/Receipt';
import { ShiftStartModal } from '@/components/shift/ShiftStartModal';
import { ShiftEndModal } from '@/components/shift/ShiftEndModal';
import { useStore } from '@/store/useStore';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { showSuccess, showError } from '@/lib/toast';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Search,
  CreditCard,
  Smartphone,
  Wallet,
  X,
  Wifi,
  WifiOff,
  CloudOff,
  RefreshCw,
  Clock,
} from 'lucide-react';

// Offline helpers - temporarily disabled for build
// import {
//   createOfflineTransaction,
//   generateOfflineTransactionCode,
// } from '@/lib/db/helpers/transactions';
// import {
//   syncOfflineTransactions,
//   enableAutoSync,
//   getSyncStatus,
// } from '@/lib/db/helpers/sync-transactions';

// Types
interface Category {
  id: string;
  name: string;
  icon: string;
  orderIndex: number;
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
  active: boolean;
  category: {
    id: string;
    name: string;
    icon: string;
  };
}

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  subtotal: number;
}

interface ReceiptData {
  transactionCode: string;
  date: Date;
  outletName: string;
  outletAddress?: string;
  outletPhone?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  changeAmount: number;
  customerName?: string;
  cashierName: string;
}

type PaymentMethod = 'CASH' | 'QRIS' | 'DEBIT' | 'CREDIT' | 'E_WALLET' | 'TRANSFER' | 'OTHER';

export default function KasirPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Zustand store
  const { user, activeShift, setUser, isOnline: storeIsOnline } = useStore();
  useNetworkStatus(); // Initialize network status monitoring

  // States
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineCount, setOfflineCount] = useState(0);
  const [outletData, setOutletData] = useState<any>(null);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Shift management states
  const [showShiftStartModal, setShowShiftStartModal] = useState(false);
  const [showShiftEndModal, setShowShiftEndModal] = useState(false);

  // Sync user data to Zustand store
  useEffect(() => {
    if (session?.user) {
      setUser({
        id: session.user.id,
        name: session.user.name || '',
        email: session.user.email || '',
        role: session.user.role as any,
        outletId: session.user.outletId || '',
      });
    }
  }, [session, setUser]);

  // Check for active shift on mount
  useEffect(() => {
    const checkActiveShift = async () => {
      if (!session?.user?.id) return;

      try {
        const response = await fetch(`/api/shifts/active?userId=${session.user.id}`);
        const data = await response.json();

        if (data.hasActiveShift && data.shift) {
          const shiftData = {
            ...data.shift,
            startTime: new Date(data.shift.startTime),
          };
          useStore.getState().setActiveShift(shiftData);
        } else if (session.user.role === 'CASHIER' && !activeShift) {
          // Auto-prompt cashier to start shift
          setShowShiftStartModal(true);
        }
      } catch (error) {
        console.error('Error checking active shift:', error);
      }
    };

    checkActiveShift();
  }, [session]);

  // Check online status
  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Get sync status - temporarily disabled
  // useEffect(() => {
  //   async function updateSyncStatus() {
  //     const status = await getSyncStatus();
  //     setOfflineCount(status.totalOffline);
  //   }

  //   updateSyncStatus();
  //   const interval = setInterval(updateSyncStatus, 10000); // Update every 10s

  //   return () => clearInterval(interval);
  // }, []);

  // Enable auto-sync - temporarily disabled
  // useEffect(() => {
  //   const cleanup = enableAutoSync(60000); // Sync every minute
  //   return cleanup;
  // }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Fetch outlet data
  useEffect(() => {
    async function fetchOutlet() {
      try {
        const res = await fetch('/api/outlets/me');
        if (res.ok) {
          const data = await res.json();
          setOutletData(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch outlet:', error);
      }
    }

    if (status === 'authenticated') {
      fetchOutlet();
    }
  }, [status]);

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();
        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    }

    if (status === 'authenticated') {
      fetchCategories();
    }
  }, [status]);

  // Fetch menu items
  useEffect(() => {
    async function fetchMenuItems() {
      try {
        const params = new URLSearchParams();
        params.set('active', 'true');
        if (selectedCategory) {
          params.set('categoryId', selectedCategory);
        }

        const res = await fetch(`/api/menu-items?${params}`);
        const data = await res.json();
        if (data.success) {
          // Convert price from Decimal/string to number
          const items = data.data.map((item: MenuItem) => ({
            ...item,
            price: Number(item.price),
            stockQuantity: Number(item.stockQuantity),
          }));
          setMenuItems(items);
          setFilteredItems(items);
        }
      } catch (error) {
        console.error('Failed to fetch menu items:', error);
      }
    }

    if (status === 'authenticated') {
      fetchMenuItems();
    }
  }, [status, selectedCategory]);

  // Filter items by search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredItems(menuItems);
    } else {
      const filtered = menuItems.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredItems(filtered);
    }
  }, [searchQuery, menuItems]);

  // Cart calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const cartDiscount = 0;
  const cartTax = 0;
  const cartTotal = cartSubtotal - cartDiscount + cartTax;
  const changeAmount = amountPaid ? Math.max(0, Number(amountPaid) - cartTotal) : 0;

  // Add to cart
  const addToCart = (menuItem: MenuItem) => {
    const existingIndex = cart.findIndex(item => item.menuItem.id === menuItem.id);

    if (existingIndex >= 0) {
      const updated = [...cart];
      const newQuantity = updated[existingIndex].quantity + 1;

      if (newQuantity > menuItem.stockQuantity) {
        alert(`Stock tidak cukup! Tersedia: ${menuItem.stockQuantity}`);
        return;
      }

      updated[existingIndex].quantity = newQuantity;
      updated[existingIndex].subtotal = newQuantity * menuItem.price;
      setCart(updated);
    } else {
      if (menuItem.stockQuantity < 1) {
        alert('Stock habis!');
        return;
      }

      setCart([
        ...cart,
        {
          menuItem,
          quantity: 1,
          subtotal: menuItem.price,
        },
      ]);
    }
  };

  // Update cart quantity
  const updateCartQuantity = (menuItemId: string, delta: number) => {
    const updated = cart.map(item => {
      if (item.menuItem.id === menuItemId) {
        const newQuantity = item.quantity + delta;

        if (newQuantity > item.menuItem.stockQuantity) {
          alert(`Stock tidak cukup! Tersedia: ${item.menuItem.stockQuantity}`);
          return item;
        }

        if (newQuantity <= 0) {
          return null;
        }

        return {
          ...item,
          quantity: newQuantity,
          subtotal: newQuantity * item.menuItem.price,
        };
      }
      return item;
    }).filter(Boolean) as CartItem[];

    setCart(updated);
  };

  // Remove from cart
  const removeFromCart = (menuItemId: string) => {
    setCart(cart.filter(item => item.menuItem.id !== menuItemId));
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    setCustomerName('');
    setNotes('');
    setAmountPaid('');
  };

  // Manual sync - temporarily disabled
  const handleManualSync = async () => {
    alert('Fitur sync offline sedang dalam pengembangan');
    // setSyncing(true);
    // try {
    //   const result = await syncOfflineTransactions();
    //   if (result.success) {
    //     alert(`Berhasil sync ${result.synced} transaksi!`);
    //   } else {
    //     alert(`Sync selesai: ${result.synced} berhasil, ${result.failed} gagal`);
    //   }
    //   // Update sync status
    //   const status = await getSyncStatus();
    //   setOfflineCount(status.totalOffline);
    // } catch (error) {
    //   alert('Gagal melakukan sync');
    // } finally {
    //   setSyncing(false);
    // }
  };

  // Process payment (online/offline)
  const handlePayment = async () => {
    if (cart.length === 0) {
      alert('Keranjang kosong!');
      return;
    }

    if (paymentMethod === 'CASH' && (!amountPaid || Number(amountPaid) < cartTotal)) {
      alert('Jumlah bayar kurang!');
      return;
    }

    setLoading(true);

    try {
      const transactionData = {
        items: cart.map(item => ({
          menuItemId: item.menuItem.id,
          itemName: item.menuItem.name,
          quantity: item.quantity,
          unitPrice: item.menuItem.price,
          subtotal: item.subtotal,
        })),
        subtotal: cartSubtotal,
        discountAmount: cartDiscount,
        taxAmount: cartTax,
        totalAmount: cartTotal,
        paymentMethod,
        paymentAmount: paymentMethod === 'CASH' ? Number(amountPaid) : cartTotal,
        changeAmount: paymentMethod === 'CASH' ? changeAmount : 0,
        customerName: customerName || undefined,
        notes: notes || undefined,
      };

      let transactionCode = '';
      let createdAt = new Date();

      // Log transaction data for debugging
      console.log('Transaction data being sent:', JSON.stringify(transactionData, null, 2));

      // Online transaction only (offline mode temporarily disabled)
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData),
      });

      if (!res.ok) {
        const error = await res.json();
        console.error('Transaction API error:', error);
        throw new Error(error.error || 'Failed to create transaction');
      }

      const data = await res.json();
      transactionCode = data.data.transactionCode;
      createdAt = new Date(data.data.createdAt);

      // Prepare receipt data
      const receipt: ReceiptData = {
        transactionCode,
        date: createdAt,
        outletName: outletData?.name || 'TetaKas',
        outletAddress: outletData?.address,
        outletPhone: outletData?.phone,
        items: cart.map(item => ({
          name: item.menuItem.name,
          quantity: item.quantity,
          price: item.menuItem.price,
          subtotal: item.subtotal,
        })),
        subtotal: cartSubtotal,
        discount: cartDiscount,
        tax: cartTax,
        total: cartTotal,
        paymentMethod,
        amountPaid: paymentMethod === 'CASH' ? Number(amountPaid) : cartTotal,
        changeAmount: paymentMethod === 'CASH' ? changeAmount : 0,
        customerName,
        cashierName: session!.user.name || 'Kasir',
      };

      // Show receipt
      setReceiptData(receipt);
      setShowReceipt(true);

      // Clear cart
      clearCart();
      setShowPaymentModal(false);

      alert('Transaksi berhasil!');
    } catch (error: any) {
      console.error('Transaction error:', error);
      alert(error.message || 'Transaksi gagal!');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
        {/* Background decorative elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
          <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-20 shadow-soft">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                  POS Kasir
                </h1>
                <p className="text-sm text-gray-600">
                  Halo, <span className="font-semibold">{session?.user?.name}</span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                {/* Online/Offline indicator */}
                <div className="flex items-center gap-2">
                  {isOnline ? (
                    <Badge variant="default" className="flex items-center gap-1 bg-success-500 hover:bg-success-600">
                      <Wifi size={14} />
                      Online
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <WifiOff size={14} />
                      Offline
                    </Badge>
                  )}

                  {offlineCount > 0 && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <CloudOff size={14} />
                      {offlineCount} belum sync
                    </Badge>
                  )}

                  {offlineCount > 0 && isOnline && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleManualSync}
                      disabled={syncing}
                      className="hover:border-primary-500 hover:text-primary-500"
                    >
                      <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                    </Button>
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={() => router.push('/dashboard')}
                  className="hover:border-primary-500 hover:text-primary-500 transition-colors"
                >
                  Dashboard
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-6 relative z-10">
          {/* Shift Indicator */}
          {activeShift && (
            <div className="mb-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <div>
                    <div className="text-sm font-semibold text-green-800 flex items-center gap-2">
                      <Clock size={16} />
                      Shift Aktif - {activeShift.userName}
                    </div>
                    <div className="text-xs text-green-600 mt-0.5">
                      Dimulai {new Date(activeShift.startTime).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })} • Saldo Awal: Rp {activeShift.openingBalance.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => setShowShiftEndModal(true)}
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Tutup Shift
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Menu Items */}
            <div className="lg:col-span-2 space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={20} />
                <Input
                  type="text"
                  placeholder="Cari menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-200 focus:border-primary-500 focus:ring-primary-500 shadow-soft"
                />
              </div>

              {/* Categories */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <Button
                  variant={selectedCategory === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className={selectedCategory === null ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700' : 'hover:border-primary-500 hover:text-primary-500'}
                >
                  Semua
                </Button>
                {categories.map(cat => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={selectedCategory === cat.id ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700' : 'hover:border-primary-500 hover:text-primary-500'}
                  >
                    {cat.icon} {cat.name}
                  </Button>
                ))}
              </div>

              {/* Menu Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredItems.map(item => (
                  <Card
                    key={item.id}
                    className="cursor-pointer hover:shadow-strong hover:scale-105 transition-all duration-300 border-gray-200 overflow-hidden group bg-white"
                    onClick={() => addToCart(item)}
                  >
                    <CardContent className="p-0">
                      {item.imageUrl && (
                        <div className="relative overflow-hidden h-32">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>
                      )}
                      <div className="p-4">
                        <h3 className="font-semibold text-sm mb-2 line-clamp-2 text-gray-900">
                          {item.name}
                        </h3>
                        <p className="text-lg font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent mb-3">
                          Rp {item.price.toLocaleString('id-ID')}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">
                            Stock: {item.stockQuantity}
                          </span>
                          <Badge
                            variant={item.stockQuantity > 0 ? 'default' : 'destructive'}
                            className={item.stockQuantity > 0 ? 'bg-success-500 hover:bg-success-600' : ''}
                          >
                            {item.stockQuantity > 0 ? 'Tersedia' : 'Habis'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">Tidak ada menu ditemukan</p>
                </div>
              )}
            </div>

            {/* Right: Cart */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24 shadow-medium border-gray-200 bg-white">
                <CardHeader className="bg-gradient-to-r from-primary-50 to-orange-50 border-b border-primary-100">
                  <CardTitle className="flex items-center gap-2 text-gray-900">
                    <div className="p-2 bg-primary-500 rounded-lg">
                      <ShoppingCart size={20} className="text-white" />
                    </div>
                    <span>Keranjang ({cart.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  {/* Cart Items */}
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary-200 scrollbar-track-gray-100">
                    {cart.map(item => (
                      <div key={item.menuItem.id} className="flex items-start gap-3 p-3 bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl border border-gray-200 hover:shadow-soft transition-shadow">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm mb-1 text-gray-900">
                            {item.menuItem.name}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            Rp {item.menuItem.price.toLocaleString('id-ID')}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateCartQuantity(item.menuItem.id, -1)}
                              className="h-7 w-7 p-0 hover:bg-primary-50 hover:border-primary-500 hover:text-primary-500"
                            >
                              <Minus size={14} />
                            </Button>
                            <span className="text-sm font-semibold w-8 text-center bg-white px-2 py-1 rounded border border-gray-200">
                              {item.quantity}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateCartQuantity(item.menuItem.id, 1)}
                              className="h-7 w-7 p-0 hover:bg-primary-50 hover:border-primary-500 hover:text-primary-500"
                            >
                              <Plus size={14} />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => removeFromCart(item.menuItem.id)}
                              className="h-7 w-7 p-0 ml-auto"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                            Rp {item.subtotal.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                    ))}

                    {cart.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        Keranjang kosong
                      </div>
                    )}
                  </div>

                  {/* Summary */}
                  {cart.length > 0 && (
                    <div className="border-t border-gray-200 pt-4 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-semibold text-gray-900">
                          Rp {cartSubtotal.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between items-center bg-gradient-to-r from-primary-50 to-orange-50 p-3 rounded-xl border border-primary-100">
                        <span className="text-lg font-bold text-gray-900">Total</span>
                        <span className="text-xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                          Rp {cartTotal.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-medium hover:shadow-strong transition-all"
                      size="lg"
                      disabled={cart.length === 0}
                      onClick={() => setShowPaymentModal(true)}
                    >
                      <CreditCard className="mr-2" size={18} />
                      Bayar Sekarang
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full hover:bg-gray-50 hover:border-primary-500 hover:text-primary-500"
                      disabled={cart.length === 0}
                      onClick={clearCart}
                    >
                      <Trash2 className="mr-2" size={18} />
                      Kosongkan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-strong border-gray-200 animate-scale-in">
              <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-primary-50 to-orange-50 border-b border-primary-100">
                <CardTitle className="text-xl font-bold text-gray-900">Pembayaran</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPaymentModal(false)}
                  className="hover:bg-white/50"
                >
                  <X size={20} />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                {/* Total */}
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6 rounded-2xl text-white shadow-medium">
                  <p className="text-sm mb-2 text-primary-100">Total Bayar</p>
                  <p className="text-4xl font-bold">
                    Rp {cartTotal.toLocaleString('id-ID')}
                  </p>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-900">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'CASH', label: 'Tunai', icon: Wallet },
                      { value: 'QRIS', label: 'QRIS', icon: Smartphone },
                      { value: 'DEBIT_CARD', label: 'Debit', icon: CreditCard },
                      { value: 'E_WALLET', label: 'E-Wallet', icon: Smartphone },
                    ].map(method => (
                      <Button
                        key={method.value}
                        variant={paymentMethod === method.value ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod(method.value as PaymentMethod)}
                        className={`h-auto py-4 transition-all ${
                          paymentMethod === method.value
                            ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 shadow-soft'
                            : 'hover:border-primary-500 hover:text-primary-500'
                        }`}
                      >
                        <method.icon className="mr-2" size={18} />
                        {method.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Amount Paid (for CASH only) */}
                {paymentMethod === 'CASH' && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <label className="block text-sm font-semibold mb-3 text-gray-900">
                      Jumlah Bayar
                    </label>
                    <Input
                      type="number"
                      placeholder="Masukkan jumlah bayar"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      className="bg-white border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                    />
                    {amountPaid && Number(amountPaid) >= cartTotal && (
                      <div className="mt-3 p-3 bg-success-50 border border-success-200 rounded-lg">
                        <p className="text-sm font-semibold text-success-700">
                          Kembalian: Rp {changeAmount.toLocaleString('id-ID')}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Customer Name */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-900">
                    Nama Pelanggan (Opsional)
                  </label>
                  <Input
                    type="text"
                    placeholder="Masukkan nama pelanggan"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-900">
                    Catatan (Opsional)
                  </label>
                  <Input
                    type="text"
                    placeholder="Catatan transaksi"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    className="flex-1 hover:bg-gray-50"
                    onClick={() => setShowPaymentModal(false)}
                    disabled={loading}
                  >
                    Batal
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700 text-white shadow-medium hover:shadow-strong transition-all"
                    onClick={handlePayment}
                    disabled={loading}
                  >
                    {loading ? 'Memproses...' : 'Proses Pembayaran'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {showReceipt && receiptData && (
        <ReceiptComponent
          data={receiptData}
          onClose={() => setShowReceipt(false)}
        />
      )}

      {/* Shift Modals */}
      <ShiftStartModal
        isOpen={showShiftStartModal}
        onClose={() => setShowShiftStartModal(false)}
        outletId={session?.user?.outletId || undefined}
      />
      <ShiftEndModal
        isOpen={showShiftEndModal}
        onClose={() => setShowShiftEndModal(false)}
      />
    </>
  );
}
