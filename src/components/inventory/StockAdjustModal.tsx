'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { db } from '@/lib/db';
import { showSuccess, showError, showWarning } from '@/lib/toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Package, X, TrendingUp, TrendingDown } from 'lucide-react';

interface StockAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItem: {
    id: string;
    name: string;
    stockQuantity: number;
    stockUnit: string;
    minStockThreshold: number | null;
  } | null;
  onSuccess?: (newQuantity: number) => void | Promise<void>;
}

const ADJUSTMENT_REASONS = [
  'Stock Opname',
  'Barang Rusak/Basi',
  'Barang Hilang',
  'Koreksi Input',
  'Lainnya',
];

export function StockAdjustModal({
  isOpen,
  onClose,
  menuItem,
  onSuccess,
}: StockAdjustModalProps) {
  const [newQuantity, setNewQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  if (!isOpen || !menuItem) return null;

  const userId = session?.user?.id;

  const difference = newQuantity
    ? parseFloat(newQuantity) - menuItem.stockQuantity
    : 0;

  const handleAdjust = async () => {
    const finalReason = reason === 'Lainnya' ? customReason : reason;

    if (!userId) {
      showError('Anda harus login terlebih dahulu');
      return;
    }

    if (!newQuantity || !finalReason) {
      showError('Lengkapi semua field yang wajib diisi');
      return;
    }

    const qty = parseFloat(newQuantity);
    if (isNaN(qty) || qty < 0) {
      showError('Stock tidak boleh negatif');
      return;
    }

    try {
      setLoading(true);

      // Get current menu item from IndexedDB
      const currentMenuItem = await db.menuItems.get(menuItem.id);

      if (!currentMenuItem) {
        throw new Error('Menu item not found');
      }

      const oldQuantity = currentMenuItem.stockQuantity;
      const difference = qty - oldQuantity;

      // Update stock and log movement atomically
      await db.transaction('rw', [db.menuItems, db.stockMovements, db.syncQueue], async () => {
        // Update menu item stock
        await db.menuItems.update(menuItem.id, {
          stockQuantity: qty,
          updatedAt: new Date(),
        });

        // Log stock movement
        await db.stockMovements.add({
          outletId: currentMenuItem.outletId,
          menuItemId: menuItem.id,
          movementType: 'ADJUSTMENT',
          quantity: Math.abs(difference),
          stockBefore: oldQuantity,
          stockAfter: qty,
          unitCost: currentMenuItem.costPrice || null,
          referenceType: 'manual_adjustment',
          referenceId: null,
          reason: finalReason,
          notes: notes || null,
          performedBy: userId,
          synced: false,
          syncedAt: null,
          createdAt: new Date(),
        });

        // Add to sync queue
        await db.syncQueue.add({
          outletId: currentMenuItem.outletId,
          entityType: 'stock_movement',
          entityId: menuItem.id,
          action: 'CREATE',
          payload: {
            menuItemId: menuItem.id,
            menuItemName: menuItem.name,
            newQuantity: qty,
            oldQuantity,
            difference,
            reason: finalReason,
            notes,
            performedBy: userId,
            timestamp: new Date().toISOString(),
          },
          retryCount: 0,
          maxRetries: 5,
          synced: false,
          syncedAt: null,
          lastError: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });

      // Trigger UI refresh BEFORE showing success message
      // Pass the new quantity to update local state
      await onSuccess?.(qty);

      showSuccess('Stock berhasil disesuaikan!');

      // Check if below threshold
      if (menuItem.minStockThreshold && qty <= menuItem.minStockThreshold) {
        showWarning(
          `⚠️ Stock ${menuItem.name} di bawah batas minimum!`,
          5000
        );
      }

      onClose();

      // Reset form
      setNewQuantity('');
      setReason('');
      setCustomReason('');
      setNotes('');
    } catch (error: any) {
      console.error('Error adjusting stock:', error);
      showError(error.message || 'Gagal menyesuaikan stock');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(num);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-strong max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="text-blue-500" size={28} />
              Sesuaikan Stock
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl mb-6 border border-blue-200">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Item:</span>
                <span className="font-semibold text-gray-900">{menuItem.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Stock Saat Ini:</span>
                <span className="font-semibold text-blue-600">
                  {formatNumber(menuItem.stockQuantity)} {menuItem.stockUnit}
                </span>
              </div>
              {menuItem.minStockThreshold && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Batas Minimum:</span>
                  <span className="font-semibold text-gray-900">
                    {formatNumber(menuItem.minStockThreshold)} {menuItem.stockUnit}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {/* New Quantity Input */}
            <div>
              <Label htmlFor="new-quantity" className="text-gray-700 font-semibold">
                Stock Baru <span className="text-red-500">*</span>
              </Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="new-quantity"
                  type="number"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="flex-1"
                  placeholder={`${menuItem.stockQuantity}`}
                  step="0.1"
                  min="0"
                />
                <div className="px-4 py-2 bg-gray-100 rounded-lg text-sm flex items-center font-medium text-gray-700">
                  {menuItem.stockUnit}
                </div>
              </div>
              {newQuantity && (
                <div className="mt-2 flex items-center gap-2">
                  {difference >= 0 ? (
                    <TrendingUp className="text-green-600" size={18} />
                  ) : (
                    <TrendingDown className="text-red-600" size={18} />
                  )}
                  <p
                    className={`text-sm font-semibold ${
                      difference >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {difference >= 0 ? '+' : ''}
                    {formatNumber(difference)} {menuItem.stockUnit}
                  </p>
                </div>
              )}
            </div>

            {/* Reason Selection */}
            <div>
              <Label className="text-gray-700 font-semibold mb-3 block">
                Alasan <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2">
                {ADJUSTMENT_REASONS.map((r) => (
                  <label
                    key={r}
                    className={`flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      reason === r
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={r}
                      checked={reason === r}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">{r}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Reason */}
            {reason === 'Lainnya' && (
              <div>
                <Label htmlFor="custom-reason" className="text-gray-700">
                  Alasan Lainnya
                </Label>
                <Input
                  id="custom-reason"
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="mt-1"
                  placeholder="Jelaskan alasan..."
                  required
                />
              </div>
            )}

            {/* Notes */}
            <div>
              <Label htmlFor="notes" className="text-gray-700">
                Catatan (Opsional)
              </Label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                rows={2}
                placeholder="Catatan tambahan..."
              />
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <Button
              onClick={onClose}
              disabled={loading}
              variant="outline"
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              onClick={handleAdjust}
              disabled={loading || !newQuantity || !reason || (reason === 'Lainnya' && !customReason)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? 'Memproses...' : 'Sesuaikan Stock'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
