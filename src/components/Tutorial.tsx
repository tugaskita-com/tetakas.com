'use client';

import { useEffect } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export interface TutorialStep {
  element: string;
  popover: {
    title: string;
    description: string;
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
  };
}

interface TutorialProps {
  steps: TutorialStep[];
  onComplete?: () => void;
  autoStart?: boolean;
}

export function Tutorial({ steps, onComplete, autoStart = false }: TutorialProps) {
  useEffect(() => {
    if (autoStart && steps.length > 0) {
      startTutorial();
    }
  }, [autoStart, steps]);

  const startTutorial = () => {
    const driverObj = driver({
      showProgress: true,
      steps: steps.map((step, index) => ({
        ...step,
        popover: {
          ...step.popover,
          nextBtnText: index === steps.length - 1 ? 'Selesai' : 'Selanjutnya',
          prevBtnText: 'Kembali',
          doneBtnText: 'Selesai',
        },
      })),
      onDestroyStarted: () => {
        driverObj.destroy();
        if (onComplete) {
          onComplete();
        }
      },
    });

    driverObj.drive();
  };

  return null; // This component doesn't render anything
}

// Predefined tutorial steps for dashboard
export const DASHBOARD_TUTORIAL_STEPS: TutorialStep[] = [
  {
    element: '#dashboard-header',
    popover: {
      title: 'Selamat Datang! 🎉',
      description: 'Mari kita lihat fitur-fitur utama TetaKas untuk membantu Anda mengelola warung dengan lebih mudah.',
      side: 'bottom',
    },
  },
  {
    element: '#menu-nav',
    popover: {
      title: 'Menu Navigasi',
      description: 'Gunakan menu ini untuk berpindah antar halaman. Anda bisa mengakses POS, Menu, Laporan, dan Pengaturan.',
      side: 'right',
    },
  },
  {
    element: '#pos-button',
    popover: {
      title: 'Point of Sale (POS) Kasir',
      description: 'Ini adalah fitur utama untuk mencatat transaksi penjualan. Klik di sini untuk memulai transaksi.',
      side: 'bottom',
    },
  },
  {
    element: '#menu-management',
    popover: {
      title: 'Manajemen Menu',
      description: 'Di sini Anda bisa menambah, edit, atau hapus menu makanan/minuman. Kategori default sudah tersedia.',
      side: 'bottom',
    },
  },
  {
    element: '#inventory',
    popover: {
      title: 'Stok Barang',
      description: 'Pantau stok menu Anda. Sistem akan memberi notifikasi jika stok menipis.',
      side: 'left',
    },
  },
  {
    element: '#reports',
    popover: {
      title: 'Laporan Penjualan',
      description: 'Lihat laporan penjualan harian, mingguan, atau bulanan. Pantau performa warung Anda!',
      side: 'left',
    },
  },
  {
    element: '#settings',
    popover: {
      title: 'Pengaturan',
      description: 'Ubah informasi warung, kelola karyawan, atau atur preferensi sistem di sini.',
      side: 'left',
    },
  },
  {
    element: '#offline-indicator',
    popover: {
      title: 'Mode Offline',
      description: 'TetaKas bisa bekerja tanpa internet! Transaksi akan otomatis tersinkronisasi saat online kembali.',
      side: 'bottom',
    },
  },
  {
    element: '#subscription-badge',
    popover: {
      title: 'Status Subscription',
      description: 'Anda sedang dalam masa trial 7 hari. Setelah itu, pilih paket yang sesuai dengan kebutuhan.',
      side: 'bottom',
    },
  },
  {
    element: '#tutorial-replay',
    popover: {
      title: 'Ulangi Tutorial',
      description: 'Lupa langkahnya? Klik di sini kapan saja untuk melihat tutorial lagi. Selamat menggunakan TetaKas! 🚀',
      side: 'top',
    },
  },
];

export default Tutorial;
