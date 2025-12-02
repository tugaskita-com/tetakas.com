'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, RefreshCw, Database, Check, X } from 'lucide-react';
import { Container } from '../ui/Container';

export const OfflineModeSection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-orange-50 via-white to-primary-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary-100/50 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-orange-100/50 rounded-full blur-3xl"></div>
      </div>

      <Container className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 bg-white border border-primary-100 px-4 py-2 rounded-full mb-6 shadow-sm">
            <WifiOff className="w-5 h-5 text-primary-600" />
            <span className="font-semibold text-primary-700">Keunggulan Utama TetaKas</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
            Tetap Jalan Offline!
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Internet mati bukan lagi masalah. TetaKas tetap berjalan lancar dengan teknologi offline-first.
          </p>
        </motion.div>

        {/* Split comparison */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Without TetaKas */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-8 border border-red-100 shadow-lg shadow-red-50"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <X className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Sistem Kasir Biasa</h3>
            </div>
            <ul className="space-y-4">
              {[
                'Internet mati, kasir berhenti total',
                'Pelanggan menunggu lama',
                'Data transaksi hilang',
                'Harus pakai internet stabil terus',
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <X className="w-5 h-5 text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-600">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* With TetaKas */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-8 border-2 border-primary-100 shadow-xl shadow-primary-50 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 bg-gradient-to-bl from-primary-500 to-orange-500 text-white px-6 py-2 rounded-bl-2xl font-bold text-sm shadow-lg">
              SOLUSI TERBAIK
            </div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">TetaKas Offline-First</h3>
            </div>
            <ul className="space-y-4">
              {[
                'Transaksi tetap jalan tanpa internet',
                'Pelanggan dilayani cepat',
                'Data tersimpan aman di device',
                'Auto-sync saat internet kembali',
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="font-medium text-gray-900">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-8 md:p-12 border border-gray-100 shadow-xl"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-center mb-10 text-gray-900">
            Bagaimana Cara Kerjanya?
          </h3>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Database,
                title: 'Data Lokal',
                description: 'Data tersimpan aman di device Anda, tidak hilang meski offline',
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                icon: WifiOff,
                title: 'Offline Mode',
                description: 'Transaksi tetap berjalan lancar tanpa koneksi internet',
                color: 'text-orange-600',
                bg: 'bg-orange-50',
              },
              {
                icon: RefreshCw,
                title: 'Auto-Sync',
                description: 'Saat internet kembali, data otomatis tersinkronisasi',
                color: 'text-green-600',
                bg: 'bg-green-50',
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <feature.icon className={`w-8 h-8 ${feature.color}`} />
                </div>
                <h4 className="text-xl font-bold mb-2 text-gray-900">{feature.title}</h4>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10 pt-8 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-2">Powered by</p>
            <p className="text-lg font-bold text-gray-900">Progressive Web App (PWA) Technology</p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};
