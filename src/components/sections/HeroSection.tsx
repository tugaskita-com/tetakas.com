'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Check, WifiOff } from 'lucide-react';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      <Container className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left column - Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            {/* Trust badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center space-x-2 bg-success-50 text-success-700 px-4 py-2 rounded-full mb-6 border border-success-200"
            >
              <Check className="w-4 h-4" />
              <span className="text-sm font-semibold">Dipercaya 100+ Warung di Indonesia</span>
            </motion.div>

            {/* Main headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Warung Tetap Jalan{' '}
              <span className="bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                Meski Internet Mati
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed">
              Platform lengkap untuk kelola kasir, stock, dan karyawan. 100% offline-first - transaksi tetap lancar tanpa internet!
            </p>

            {/* Key benefits badges */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start">
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-soft">
                <WifiOff className="w-5 h-5 text-primary-500" />
                <span className="text-sm text-black font-medium">100% Offline Mode</span>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-soft">
                <Check className="w-5 h-5 text-success-500" />
                <span className="text-sm text-black font-medium">Tanpa Kontrak</span>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-soft">
                <Check className="w-5 h-5 text-success-500" />
                <span className="text-sm text-black font-medium">Setup 5 Menit</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button variant="default" size="lg" className="group">
                Mulai Gratis 7 Hari
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline" size="lg" className="group">
                <Play className="mr-2 w-5 h-5" />
                Lihat Demo
              </Button>
            </div>

            {/* Trust indicator */}
            <p className="text-sm text-gray-500 mt-6">
              Tidak perlu kartu kredit • Cancel kapan saja
            </p>
          </motion.div>

          {/* Right column - Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative"
          >
            {/* POS Interface Mockup using CSS */}
            <div className="relative mx-auto max-w-md lg:max-w-lg">
              {/* Device frame */}
              <div className="bg-gray-900 rounded-3xl p-6 shadow-strong">
                <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
                  {/* Header bar */}
                  <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <WifiOff className="w-5 h-5 text-white" />
                      <span className="text-white font-semibold text-sm">Mode Offline</span>
                    </div>
                    <div className="bg-success-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                      AKTIF
                    </div>
                  </div>

                  {/* Mock content */}
                  <div className="p-6 space-y-4">
                    {/* Menu items */}
                    <div className="grid grid-cols-2 gap-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200"
                        >
                          <div className="w-full h-16 bg-gradient-to-br from-primary-200 to-primary-300 rounded-lg mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded mb-1"></div>
                          <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                        </div>
                      ))}
                    </div>

                    {/* Transaction summary */}
                    <div className="bg-gradient-to-r from-primary-50 to-orange-50 rounded-xl p-4 border border-primary-200">
                      <div className="flex justify-between items-center mb-2">
                        <div className="h-3 bg-primary-300 rounded w-1/3"></div>
                        <div className="h-4 bg-primary-500 rounded w-1/4"></div>
                      </div>
                      <div className="h-2 bg-primary-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-strong p-4 border-2 border-success-500"
              >
                <div className="flex items-center space-x-2">
                  <Check className="w-6 h-6 text-success-500" />
                  <div>
                    <p className="text-xs text-gray-600">Data Aman</p>
                    <p className="text-sm font-bold text-gray-900">Auto-Sync</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};
