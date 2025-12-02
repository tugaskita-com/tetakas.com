'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { showSuccess, showError } from '@/lib/toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

interface ShiftStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  outletId?: string;
}

export function ShiftStartModal({ isOpen, onClose, outletId }: ShiftStartModalProps) {
  const [openingBalance, setOpeningBalance] = useState<string>('0');
  const [loading, setLoading] = useState(false);
  const { user, setActiveShift } = useStore();

  if (!isOpen || !user) return null;

  const handleStartShift = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/shifts/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          openingBalance: parseFloat(openingBalance) || 0,
          outletId: outletId || user.outletId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start shift');
      }

      // Convert ISO string back to Date for Zustand
      const shiftData = {
        ...data.shift,
        startTime: new Date(data.shift.startTime),
      };

      setActiveShift(shiftData);
      showSuccess('Shift berhasil dimulai!');
      onClose();
    } catch (error: any) {
      showError(error.message || 'Gagal memulai shift');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-strong max-w-md w-full">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-2 text-gray-900">Mulai Shift</h2>
          <p className="text-sm text-gray-600 mb-6">
            Catat saldo awal kas untuk memulai shift Anda
          </p>

          <div className="space-y-4">
            <div>
              <Label htmlFor="cashier" className="text-gray-700">
                Kasir
              </Label>
              <Input
                id="cashier"
                type="text"
                value={user.name}
                disabled
                className="bg-gray-50 border-gray-200"
              />
            </div>

            <div>
              <Label htmlFor="opening-balance" className="text-gray-700">
                Saldo Awal Kas (Opsional)
              </Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  Rp
                </span>
                <Input
                  id="opening-balance"
                  type="number"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="pl-10"
                  placeholder="0"
                  min="0"
                  step="1000"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Jumlah uang tunai di laci kasir saat memulai shift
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
              onClick={handleStartShift}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
            >
              {loading ? 'Memproses...' : 'Mulai Shift'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
