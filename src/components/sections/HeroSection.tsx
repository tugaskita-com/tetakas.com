'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, CheckCircle2, WifiOff, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-white">
      {/* Background decorative elements - subtle and professional */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-primary-50/50 to-transparent rounded-full blur-3xl opacity-60 translate-x-1/3 -translate-y-1/4"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-secondary-50/50 to-transparent rounded-full blur-3xl opacity-60 -translate-x-1/3 translate-y-1/4"></div>
      </div>

      <Container className="relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          {/* Left column - Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 text-center lg:text-left"
          >
            {/* Trust badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center space-x-2 bg-white border border-gray-200 rounded-full px-4 py-1.5 mb-8 shadow-sm"
            >
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success-500"></span>
              </span>
              <span className="text-sm font-medium text-gray-600">Dipercaya 100+ Warung di Indonesia</span>
            </motion.div>

            {/* Main headline */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 tracking-tight leading-[1.1]">
              Kelola Warung{' '}
              <span className="text-primary-600 relative whitespace-nowrap">
                Tanpa Internet
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-primary-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Aplikasi kasir offline-first yang memastikan bisnis Anda tetap berjalan lancar 24/7. Sinkronisasi otomatis saat online kembali.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
              <Button variant="default" size="lg" className="h-14 px-8 text-lg rounded-xl shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 transition-all">
                Mulai Gratis 7 Hari
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button variant="outline" size="lg" className="h-14 px-8 text-lg rounded-xl border-gray-200 hover:bg-gray-50 hover:text-gray-900">
                <Play className="mr-2 w-5 h-5 fill-current" />
                Lihat Demo
              </Button>
            </div>

            {/* Key benefits */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-left border-t border-gray-100 pt-8">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                  <WifiOff className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">100% Offline</h3>
                  <p className="text-sm text-gray-500">Jalan tanpa internet</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Data Aman</h3>
                  <p className="text-sm text-gray-500">Backup otomatis</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Cepat</h3>
                  <p className="text-sm text-gray-500">Transaksi instan</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right column - Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 relative w-full max-w-[600px] lg:max-w-none"
          >
            <div className="relative">
              {/* Main Image Container */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white">
                <div className="aspect-[4/3] relative bg-gray-100">
                  {/* Placeholder for a high-quality dashboard/POS image */}
                   <img 
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                    alt="TetaKas Dashboard Interface" 
                    className="object-cover w-full h-full"
                  />
                  
                  {/* Overlay gradient for better text contrast if needed, though we use the image directly here */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>

              {/* Floating Element 1 - Sales Stats */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="absolute -right-6 top-12 bg-white p-4 rounded-xl shadow-xl border border-gray-100 max-w-[200px] hidden md:block"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Penjualan Hari Ini</p>
                    <p className="font-bold text-gray-900">Rp 2.500.000</p>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                  <div className="bg-green-500 h-1.5 rounded-full w-[75%]"></div>
                </div>
              </motion.div>

              {/* Floating Element 2 - Offline Status */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="absolute -left-6 bottom-12 bg-white p-4 rounded-xl shadow-xl border border-gray-100 hidden md:block"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                    <WifiOff className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Mode Offline Aktif</p>
                    <p className="text-xs text-gray-500">Data tersimpan di perangkat</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-500 ml-2" />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

