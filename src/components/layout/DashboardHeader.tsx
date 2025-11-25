'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/Button';

interface DashboardHeaderProps {
  outletName: string;
}

export function DashboardHeader({ outletName }: DashboardHeaderProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    const confirmed = confirm('Apakah Anda yakin ingin keluar?');

    if (confirmed) {
      try {
        setIsLoggingOut(true);
        await signOut({
          callbackUrl: '/',
          redirect: true
        });
      } catch (error) {
        console.error('Error during logout:', error);
        setIsLoggingOut(false);
        alert('Terjadi kesalahan saat logout. Silakan coba lagi.');
      }
    }
  };

  return (
    <header className="bg-white border-b shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600">{outletName}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="default" onClick={() => window.location.href = '/kasir'}>
              🧾 POS Kasir
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
              Beranda
            </Button>
            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Keluar...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  🚪 Keluar
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
