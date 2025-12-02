'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Package, BarChart3, Users, Check, WifiOff, Store, Zap } from 'lucide-react';
import { Container } from '../ui/Container';

const features = [
  {
    id: 'offline',
    title: '100% Offline First',
    description: 'Tetap jualan lancar meski internet mati total. Data tersimpan aman dan auto-sync saat online.',
    icon: WifiOff,
    color: 'text-red-600',
    bg: 'bg-red-50',
    colSpan: 'md:col-span-2',
    items: ['Auto-sync saat online', 'Data tersimpan aman', 'Tanpa delay server']
  },
  {
    id: 'pos',
    title: 'Point of Sale',
    description: 'Kasir cepat & mudah digunakan.',
    icon: ShoppingCart,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    colSpan: 'md:col-span-1',
    items: ['Multi-payment', 'Cetak struk', 'Diskon custom']
  },
  {
    id: 'inventory',
    title: 'Smart Inventory',
    description: 'Pantau stok real-time.',
    icon: Package,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    colSpan: 'md:col-span-1',
    items: ['Tracking stok', 'Opname mudah', 'Alert stok rendah']
  },
  {
    id: 'multi-outlet',
    title: 'Multi Outlet Management',
    description: 'Kelola banyak cabang dari satu dashboard pusat. Monitor performa semua outlet secara real-time tanpa ribet.',
    icon: Store,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    colSpan: 'md:col-span-2',
    items: ['Monitor semua cabang', 'Transfer stok antar cabang', 'Laporan konsolidasi']
  },
  {
    id: 'reporting',
    title: 'Laporan Lengkap',
    description: 'Analisa performa bisnis detail.',
    icon: BarChart3,
    color: 'text-green-600',
    bg: 'bg-green-50',
    colSpan: 'md:col-span-1',
    items: ['Laba rugi', 'Produk terlaris', 'Export Excel/PDF']
  },
  {
    id: 'hris',
    title: 'Manajemen Karyawan',
    description: 'Kelola absensi & performa.',
    icon: Users,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    colSpan: 'md:col-span-1',
    items: ['Absensi wajah', 'Hitung komisi', 'Hak akses']
  }
];

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-24 bg-white" id="fitur">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-primary-50 text-primary-600 px-4 py-1.5 rounded-full mb-6 border border-primary-100">
              <Zap className="w-4 h-4 fill-current" />
              <span className="text-sm font-bold">Fitur Unggulan</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
              Semua Yang Anda Butuhkan <br/> Untuk Bertumbuh
            </h2>
            <p className="text-xl text-gray-600">
              Satu aplikasi untuk menggantikan mesin kasir jadul, buku stok manual, dan rekap laporan yang membosankan.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`${feature.colSpan} group`}
            >
              <div className="h-full bg-gray-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100 relative overflow-hidden">
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${feature.bg} group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className={`w-6 h-6 ${feature.color}`} />
                    </div>
                    {feature.colSpan === 'md:col-span-2' && (
                      <span className="bg-white px-3 py-1 rounded-full text-xs font-bold text-gray-900 border border-gray-100 shadow-sm">
                        Unggulan
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed flex-grow">
                    {feature.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {feature.items.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center text-sm font-medium text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-100">
                        <Check className="w-3.5 h-3.5 text-green-500 mr-1.5" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
};

