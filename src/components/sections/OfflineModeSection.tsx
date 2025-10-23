'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, RefreshCw, Database, Check, X } from 'lucide-react';
import { Container } from '../ui/Container';

export const OfflineModeSection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-500 to-orange-500 text-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <Container className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
            <WifiOff className="w-5 h-5" />
            <span className="font-semibold">Keunggulan Utama TetaKas</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Tetap Jalan Offline!
          </h2>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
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
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border-2 border-red-300"
          >
            <div className="flex items-center space-x-3 mb-6">
              <X className="w-8 h-8 text-red-300" />
              <h3 className="text-2xl font-bold">Sistem Kasir Biasa</h3>
            </div>
            <ul className="space-y-4">
              {[
                'Internet mati, kasir berhenti total',
                'Pelanggan menunggu lama',
                'Data transaksi hilang',
                'Harus pakai internet stabil terus',
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <X className="w-5 h-5 text-red-300 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="text-white/90">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* With TetaKas */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 border-2 border-success-300 relative"
          >
            <div className="absolute -top-4 -right-4 bg-success-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg">
              SOLUSI TERBAIK
            </div>
            <div className="flex items-center space-x-3 mb-6">
              <Check className="w-8 h-8 text-success-300" />
              <h3 className="text-2xl font-bold">TetaKas Offline-First</h3>
            </div>
            <ul className="space-y-4">
              {[
                'Transaksi tetap jalan tanpa internet',
                'Pelanggan dilayani cepat',
                'Data tersimpan aman di device',
                'Auto-sync saat internet kembali',
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <Check className="w-5 h-5 text-success-300 mr-3 flex-shrink-0 mt-0.5" />
                  <span className="font-medium">{item}</span>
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
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 md:p-12"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-center mb-10">
            Bagaimana Cara Kerjanya?
          </h3>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Database,
                title: 'Data Lokal',
                description: 'Data tersimpan aman di device Anda, tidak hilang meski offline',
              },
              {
                icon: WifiOff,
                title: 'Offline Mode',
                description: 'Transaksi tetap berjalan lancar tanpa koneksi internet',
              },
              {
                icon: RefreshCw,
                title: 'Auto-Sync',
                description: 'Saat internet kembali, data otomatis tersinkronisasi',
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold mb-2">{feature.title}</h4>
                <p className="text-white/80">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10 pt-8 border-t border-white/20">
            <p className="text-sm text-white/80 mb-2">Powered by</p>
            <p className="text-lg font-bold">Progressive Web App (PWA) Technology</p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};
