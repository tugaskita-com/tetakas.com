'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { AuthModal } from '@/components/auth/AuthModal';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { data: session, status } = useSession();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  const handleOpenLogin = () => {
    setAuthModalTab('login');
    setAuthModalOpen(true);
  };

  const handleOpenRegister = () => {
    setAuthModalTab('register');
    setAuthModalOpen(true);
  };

  return (
    <>
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-blue-600">Tetakas.com</h1>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                POS Offline
              </span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-gray-600 hover:text-gray-900">
                Fitur
              </a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900">
                Harga
              </a>
              <a href="#about" className="text-gray-600 hover:text-gray-900">
                Tentang
              </a>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-3">
              {status === 'loading' ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : session ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-700">
                    Halo, <span className="font-semibold">{session.user.name}</span>
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = '/dashboard'}
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => signOut({ callbackUrl: '/' })}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <>
                  <Button variant="ghost" onClick={handleOpenLogin}>
                    Login
                  </Button>
                  <Button onClick={handleOpenRegister}>
                    Daftar Gratis
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Auth Modal */}
      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab={authModalTab}
      />
    </>
  );
}
