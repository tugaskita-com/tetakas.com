'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Package,
  TrendingDown,
  TrendingUp,
  Eye,
  X,
  Upload,
  DollarSign,
  Box,
  Settings,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/badge';
import { StockAdjustModal } from '@/components/inventory/StockAdjustModal';

// Types
interface Category {
  id: string;
  name: string;
  icon: string;
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  costPrice?: number;
  stockQuantity: number;
  stockUnit?: string;
  minStockThreshold?: number;
  imageUrl?: string;
  active: boolean;
  category: {
    id: string;
    name: string;
    icon: string;
  };
}

export default function MenuManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // States
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [showStockAdjustModal, setShowStockAdjustModal] = useState(false);
  const [itemToAdjust, setItemToAdjust] = useState<any>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    categoryId: '',
    price: '',
    costPrice: '',
    stockQuantity: '',
    minStockThreshold: '',
    active: true,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();
        if (data.success) {
          setCategories(data.data);

          // Sync to IndexedDB
          if (typeof window !== 'undefined') {
            const { db } = await import('@/lib/db');
            for (const cat of data.data) {
              await db.categories.put({
                ...cat,
                createdAt: new Date(cat.createdAt),
                updatedAt: new Date(cat.updatedAt),
              });
            }
          }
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
  const fetchMenuItems = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory) {
        params.set('categoryId', selectedCategory);
      }

      const res = await fetch(`/api/menu-items?${params}`);
      const data = await res.json();

      if (data.success) {
        setMenuItems(data.data);
        setFilteredItems(data.data);

        // Sync to IndexedDB in background for offline/stock adjustment
        if (typeof window !== 'undefined') {
          const { db } = await import('@/lib/db');
          for (const item of data.data) {
            await db.menuItems.put({
              ...item,
              createdAt: new Date(item.createdAt),
              updatedAt: new Date(item.updatedAt),
              deletedAt: item.deletedAt ? new Date(item.deletedAt) : null,
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch menu items:', error);
    }
  };

  useEffect(() => {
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
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredItems(filtered);
    }
  }, [searchQuery, menuItems]);

  // Stats calculations
  const totalItems = menuItems.length;
  const activeItems = menuItems.filter(item => item.active).length;
  const lowStockItems = menuItems.filter(
    item => item.minStockThreshold && item.stockQuantity <= item.minStockThreshold
  ).length;
  const totalValue = menuItems.reduce((sum, item) => sum + (item.price * item.stockQuantity), 0);

  // Handlers
  const handleOpenCreateModal = () => {
    setModalMode('create');
    setFormData({
      name: '',
      description: '',
      categoryId: '',
      price: '',
      costPrice: '',
      stockQuantity: '',
      minStockThreshold: '',
      active: true,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (item: MenuItem) => {
    setModalMode('edit');
    setSelectedItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      categoryId: item.category.id,
      price: String(item.price),
      costPrice: item.costPrice ? String(item.costPrice) : '',
      stockQuantity: String(item.stockQuantity),
      minStockThreshold: item.minStockThreshold ? String(item.minStockThreshold) : '',
      active: item.active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description || undefined,
        categoryId: formData.categoryId,
        price: Number(formData.price),
        costPrice: formData.costPrice ? Number(formData.costPrice) : undefined,
        stockQuantity: Number(formData.stockQuantity),
        minStockThreshold: formData.minStockThreshold ? Number(formData.minStockThreshold) : undefined,
        active: formData.active,
      };

      const url = modalMode === 'create'
        ? '/api/menu-items'
        : `/api/menu-items/${selectedItem?.id}`;

      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to save menu item');
      }

      alert(modalMode === 'create' ? 'Menu item created!' : 'Menu item updated!');
      setShowModal(false);
      fetchMenuItems();
    } catch (error: any) {
      alert(error.message || 'Failed to save menu item');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const res = await fetch(`/api/menu-items/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete');
      }

      alert('Menu item deleted!');
      fetchMenuItems();
    } catch (error: any) {
      alert(error.message || 'Failed to delete menu item');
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
                Manajemen Menu
              </h1>
              <p className="text-sm text-gray-600">
                Kelola produk dan stok Anda
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
                className="hover:border-primary-500 hover:text-primary-500 transition-colors"
              >
                Dashboard
              </Button>
              <Button
                onClick={handleOpenCreateModal}
                className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-medium hover:shadow-strong transition-all"
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Menu
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600">
                <Package className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Total Menu</h3>
            <p className="text-3xl font-bold text-gray-900">{totalItems}</p>
            <p className="text-sm text-gray-500 mt-1">{activeItems} aktif</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-red-600">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Stok Rendah</h3>
            <p className="text-3xl font-bold text-gray-900">{lowStockItems}</p>
            <p className="text-sm text-gray-500 mt-1">Perlu restock</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-success-500 to-success-600">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Nilai Stok</h3>
            <p className="text-3xl font-bold text-gray-900">
              Rp {(totalValue / 1000).toFixed(0)}K
            </p>
            <p className="text-sm text-gray-500 mt-1">Total inventory</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-secondary-500 to-secondary-600">
                <Box className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Kategori</h3>
            <p className="text-3xl font-bold text-gray-900">{categories.length}</p>
            <p className="text-sm text-gray-500 mt-1">Total kategori</p>
          </motion.div>
        </div>

        {/* Filters */}
        <Card className="mb-6 shadow-soft border-gray-200">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={20} />
                <Input
                  type="text"
                  placeholder="Cari menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-200 focus:border-primary-500 focus:ring-primary-500"
                />
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <Button
                  variant={selectedCategory === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(null)}
                  className={selectedCategory === null ? 'bg-gradient-to-r from-primary-500 to-primary-600' : 'hover:border-primary-500 hover:text-primary-500'}
                >
                  Semua
                </Button>
                {categories.map(cat => (
                  <Button
                    key={cat.id}
                    variant={selectedCategory === cat.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={selectedCategory === cat.id ? 'bg-gradient-to-r from-primary-500 to-primary-600' : 'hover:border-primary-500 hover:text-primary-500'}
                  >
                    {cat.icon} {cat.name}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-strong transition-all duration-300 border-gray-200 group bg-white">
                <CardContent className="p-0">
                  {/* Image */}
                  {item.imageUrl ? (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <Package className="w-16 h-16 text-gray-400" />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
                        {item.name}
                      </h3>
                      <Badge
                        variant={item.active ? 'default' : 'destructive'}
                        className={item.active ? 'bg-success-500' : ''}
                      >
                        {item.active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>

                    {item.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Harga</span>
                        <span className="font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                          Rp {item.price.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Stok</span>
                        <span className={`font-semibold ${
                          item.minStockThreshold && item.stockQuantity <= item.minStockThreshold
                            ? 'text-red-600'
                            : 'text-gray-900'
                        }`}>
                          {item.stockQuantity} {item.minStockThreshold && item.stockQuantity <= item.minStockThreshold && '⚠️'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Kategori</span>
                        <span className="text-sm font-medium text-gray-900">
                          {item.category.icon} {item.category.name}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 hover:border-primary-500 hover:text-primary-500"
                          onClick={() => handleOpenEditModal(item)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="hover:border-red-500 hover:text-red-500"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full hover:border-blue-500 hover:text-blue-500"
                        onClick={() => {
                          setItemToAdjust({
                            id: item.id,
                            name: item.name,
                            stockQuantity: item.stockQuantity,
                            stockUnit: item.stockUnit || 'pcs',
                            minStockThreshold: item.minStockThreshold || null,
                          });
                          setShowStockAdjustModal(true);
                        }}
                      >
                        <Settings className="w-4 h-4 mr-1" />
                        Sesuaikan Stock
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">Belum ada menu</p>
            <Button
              onClick={handleOpenCreateModal}
              className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Menu Pertama
            </Button>
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-strong max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-gradient-to-r from-primary-50 to-orange-50 border-b border-primary-100 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {modalMode === 'create' ? 'Tambah Menu Baru' : 'Edit Menu'}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowModal(false)}
                className="hover:bg-white/50"
              >
                <X size={20} />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-900">
                  Nama Menu *
                </label>
                <Input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Nasi Goreng Spesial"
                  className="border-gray-300 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-900">
                  Deskripsi
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Deskripsi menu..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-900">
                  Kategori *
                </label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900">
                    Harga Jual *
                  </label>
                  <Input
                    type="number"
                    required
                    min="0"
                    step="100"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="10000"
                    className="border-gray-300 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900">
                    Harga Modal
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    placeholder="7000"
                    className="border-gray-300 focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900">
                    Stok Awal *
                  </label>
                  <Input
                    type="number"
                    required
                    min="0"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    placeholder="100"
                    className="border-gray-300 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-900">
                    Min. Stok
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.minStockThreshold}
                    onChange={(e) => setFormData({ ...formData, minStockThreshold: e.target.value })}
                    placeholder="10"
                    className="border-gray-300 focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <label htmlFor="active" className="ml-2 text-sm font-medium text-gray-900">
                  Menu Aktif (tampil di kasir)
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 hover:bg-gray-50"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700 text-white"
                  disabled={loading}
                >
                  {loading ? 'Menyimpan...' : modalMode === 'create' ? 'Tambah Menu' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      <StockAdjustModal
        isOpen={showStockAdjustModal}
        onClose={() => {
          setShowStockAdjustModal(false);
          setItemToAdjust(null);
        }}
        menuItem={itemToAdjust}
        onSuccess={async (newQuantity: number) => {
          // Update local state immediately without refetching from API
          if (itemToAdjust) {
            setMenuItems(prev => prev.map(item =>
              item.id === itemToAdjust.id
                ? { ...item, stockQuantity: newQuantity }
                : item
            ));
            setFilteredItems(prev => prev.map(item =>
              item.id === itemToAdjust.id
                ? { ...item, stockQuantity: newQuantity }
                : item
            ));
          }
        }}
      />
    </div>
  );
}
