'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { showSuccess, showError } from '@/lib/toast';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { AlertTriangle, X } from 'lucide-react';

interface VoidTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: {
    id: number;
    transactionCode: string;
    totalAmount: number;
    transactionDate: Date | string;
  } | null;
  onSuccess?: () => void;
}

const VOID_REASONS = [
  'Salah input',
  'Customer batal',
  'Menu tidak tersedia',
  'Lainnya',
];

export function VoidTransactionModal({
  isOpen,
  onClose,
  transaction,
  onSuccess,
}: VoidTransactionModalProps) {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useStore();

  if (!isOpen || !transaction || !user) return null;

  const handleVoid = async () => {
    const finalReason =
      selectedReason === 'Lainnya' ? customReason : selectedReason;

    if (!finalReason) {
      showError('Pilih atau masukkan alasan void');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch('/api/transactions/void', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: transaction.id,
          voidReason: finalReason,
          voidBy: user.id,
          userRole: user.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to void transaction');
      }

      showSuccess('Transaksi berhasil dibatalkan! Stock telah dikembalikan.');
      onSuccess?.();
      onClose();

      // Reset form
      setSelectedReason('');
      setCustomReason('');
    } catch (error: any) {
      showError(error.message || 'Gagal membatalkan transaksi');
    } finally {
      setLoading(false);
    }
  };

  // Check transaction age
  const transactionAge =
    Date.now() - new Date(transaction.transactionDate).getTime();
  const hoursSince = transactionAge / 1000 / 60 / 60;
  const canVoid = user.role === 'OUTLET_OWNER' || user.role === 'SUPER_ADMIN' || hoursSince <= 24;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-strong max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="text-red-500" size={28} />
              Batalkan Transaksi
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {!canVoid ? (
            <div className="bg-red-50 border-2 border-red-200 p-4 rounded-xl">
              <p className="text-red-800 text-sm font-medium">
                ⚠️ Transaksi ini sudah lebih dari 24 jam. Hanya owner yang dapat
                membatalkan transaksi lama.
              </p>
              <Button
                onClick={onClose}
                className="w-full mt-4"
              >
                Tutup
              </Button>
            </div>
          ) : (
            <>
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl mb-6 border border-gray-200">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Kode Transaksi:</span>
                    <span className="font-semibold text-gray-900">
                      {transaction.transactionCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(transaction.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tanggal:</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(transaction.transactionDate).toLocaleString(
                        'id-ID',
                        {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-gray-700 font-semibold mb-3 block">
                    Alasan Pembatalan <span className="text-red-500">*</span>
                  </Label>
                  <div className="space-y-2">
                    {VOID_REASONS.map((reason) => (
                      <label
                        key={reason}
                        className={`flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedReason === reason
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="voidReason"
                          value={reason}
                          checked={selectedReason === reason}
                          onChange={(e) => setSelectedReason(e.target.value)}
                          className="w-4 h-4 text-red-600 focus:ring-red-500"
                        />
                        <span className="text-sm font-medium text-gray-700">{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {selectedReason === 'Lainnya' && (
                  <div>
                    <Label htmlFor="custom-reason" className="text-gray-700">
                      Alasan Lainnya
                    </Label>
                    <textarea
                      id="custom-reason"
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                      rows={2}
                      placeholder="Jelaskan alasan pembatalan..."
                      required
                    />
                  </div>
                )}

                <div className="bg-yellow-50 border-2 border-yellow-200 p-4 rounded-xl">
                  <p className="text-xs text-yellow-800 font-medium">
                    ⚠️ Stock akan dikembalikan secara otomatis. Pembatalan tidak
                    dapat di-undo.
                  </p>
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
                  onClick={handleVoid}
                  disabled={loading || !selectedReason || (selectedReason === 'Lainnya' && !customReason)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  {loading ? 'Memproses...' : 'Batalkan Transaksi'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
