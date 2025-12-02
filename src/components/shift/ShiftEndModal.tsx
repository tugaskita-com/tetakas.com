'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { db } from '@/lib/db';
import { showSuccess, showError } from '@/lib/toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { formatDistanceToNow } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

interface ShiftEndModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShiftSummary {
  totalSales: number;
  transactionCount: number;
  expectedCash: number;
}

export function ShiftEndModal({ isOpen, onClose }: ShiftEndModalProps) {
  const [actualBalance, setActualBalance] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [shiftSummary, setShiftSummary] = useState<ShiftSummary>({
    totalSales: 0,
    transactionCount: 0,
    expectedCash: 0,
  });

  const { activeShift, setActiveShift } = useStore();

  useEffect(() => {
    if (isOpen && activeShift) {
      calculateShiftSummary();
    }
  }, [isOpen, activeShift]);

  const calculateShiftSummary = async () => {
    if (!activeShift) return;

    try {
      const startTime = new Date(activeShift.startTime);
      const now = new Date();

      // Get cash transactions during shift
      const transactions = await db.transactions
        .where('cashierId')
        .equals(activeShift.userId)
        .and((tx) => {
          const txDate = new Date(tx.transactionDate);
          return (
            txDate >= startTime &&
            txDate <= now &&
            tx.status === 'COMPLETED' &&
            tx.paymentMethod === 'CASH'
          );
        })
        .toArray();

      const totalCashSales = transactions.reduce(
        (sum, tx) => sum + tx.totalAmount,
        0
      );
      const expectedCash = activeShift.openingBalance + totalCashSales;

      setShiftSummary({
        totalSales: totalCashSales,
        transactionCount: transactions.length,
        expectedCash,
      });
    } catch (error) {
      console.error('Error calculating shift summary:', error);
    }
  };

  const handleEndShift = async () => {
    if (!activeShift) return;

    try {
      setLoading(true);

      const response = await fetch('/api/shifts/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shiftId: activeShift.id,
          closingBalance: shiftSummary.expectedCash,
          actualBalance: parseFloat(actualBalance),
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to end shift');
      }

      setActiveShift(null);
      showSuccess('Shift berhasil ditutup!');
      onClose();

      // Show summary in console for now (can create custom modal later)
      console.log('Shift Summary:', data.summary);
    } catch (error: any) {
      showError(error.message || 'Gagal menutup shift');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !activeShift) return null;

  const cashDifference = actualBalance
    ? parseFloat(actualBalance) - shiftSummary.expectedCash
    : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const shiftDuration = formatDistanceToNow(new Date(activeShift.startTime), {
    addSuffix: false,
    locale: localeId,
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-strong max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-2 text-gray-900">Tutup Shift</h2>
          <p className="text-sm text-gray-600 mb-6">
            Durasi shift: {shiftDuration}
          </p>

          <div className="space-y-4">
            {/* Shift Summary */}
            <div className="bg-gradient-to-r from-primary-50 to-orange-50 p-5 rounded-xl border border-primary-100">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-primary-500">📊</span>
                Ringkasan Shift
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Penjualan Tunai:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(shiftSummary.totalSales)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Jumlah Transaksi:</span>
                  <span className="font-semibold text-gray-900">
                    {shiftSummary.transactionCount}x
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Saldo Awal:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(activeShift.openingBalance)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary-200">
                  <span className="font-semibold text-gray-900">Kas Seharusnya:</span>
                  <span className="font-bold text-primary-600">
                    {formatCurrency(shiftSummary.expectedCash)}
                  </span>
                </div>
              </div>
            </div>

            {/* Actual Balance Input */}
            <div>
              <Label htmlFor="actual-balance" className="text-gray-700">
                Kas Aktual (di Laci) <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  Rp
                </span>
                <Input
                  id="actual-balance"
                  type="number"
                  value={actualBalance}
                  onChange={(e) => setActualBalance(e.target.value)}
                  className="pl-10"
                  placeholder="0"
                  min="0"
                  step="1000"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Hitung jumlah uang tunai yang benar-benar ada di laci kasir
              </p>
            </div>

            {/* Cash Difference */}
            {actualBalance && (
              <div
                className={`p-4 rounded-xl border-2 ${
                  Math.abs(cashDifference) < 1000
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Selisih Kas:</span>
                  <span
                    className={`font-bold text-lg ${
                      Math.abs(cashDifference) < 1000
                        ? 'text-green-600'
                        : cashDifference > 0
                        ? 'text-blue-600'
                        : 'text-red-600'
                    }`}
                  >
                    {cashDifference >= 0 ? '+' : ''}
                    {formatCurrency(cashDifference)}
                  </span>
                </div>
                {Math.abs(cashDifference) >= 1000 && (
                  <p className="text-xs text-gray-600 mt-2">
                    {cashDifference > 0
                      ? '⚠️ Kas lebih dari yang seharusnya'
                      : '⚠️ Kas kurang dari yang seharusnya'}
                  </p>
                )}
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
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                rows={3}
                placeholder="Tambahkan catatan jika ada kejadian khusus selama shift..."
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
              onClick={handleEndShift}
              disabled={loading || !actualBalance}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? 'Memproses...' : 'Tutup Shift'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
