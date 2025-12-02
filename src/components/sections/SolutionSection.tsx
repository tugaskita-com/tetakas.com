'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, Package, Users, Check, ArrowRight, WifiOff, Zap, ShieldCheck } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export const SolutionSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);

  const solutions = [
    {
      id: 'pos',
      icon: Smartphone,
      title: 'Offline-First POS',
      subtitle: 'Tetap Jalan Tanpa Internet',
      description: 'Kasir tidak boleh berhenti hanya karena internet mati. TetaKas memastikan operasional warung Anda tetap lancar 24/7 dengan teknologi sinkronisasi otomatis.',
      features: [
        'Transaksi offline tanpa gangguan',
        'Auto-sync saat internet kembali',
        'Tidak ada data loss',
        'Multi payment method',
      ],
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      gradient: 'from-orange-500 to-red-500',
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'inventory',
      icon: Package,
      title: 'Kelola Stock Otomatis',
      subtitle: 'Stock Selalu Terpantau',
      description: 'Ucapkan selamat tinggal pada selisih stok. Sistem kami mencatat setiap barang masuk dan keluar secara real-time, memberikan Anda ketenangan pikiran.',
      features: [
        'Auto deduct saat transaksi',
        'Alert stock rendah',
        'Laporan stock real-time',
        'Hitung HPP otomatis',
      ],
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      gradient: 'from-blue-500 to-indigo-500',
      image: 'https://images.unsplash.com/photo-1586880244406-556ebe35f282?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    },
    {
      id: 'employees',
      icon: Users,
      title: 'Manajemen Karyawan',
      subtitle: 'Atur Shift & Gaji Mudah',
      description: 'Kelola tim Anda dengan lebih efisien. Pantau kinerja, atur jadwal, dan hitung komisi secara otomatis dalam satu dashboard.',
      features: [
        'Absensi digital dengan lokasi',
        'Hitung gaji & komisi otomatis',
        'Atur shift dengan mudah',
        'Laporan kinerja karyawan',
      ],
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      gradient: 'from-purple-500 to-pink-500',
      image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'
    },
  ];

  return (
    <section id="fitur" className="py-24 bg-gray-50 overflow-hidden">
      <Container>
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
              Solusi Lengkap untuk <br/> <span className="text-primary-600">Warung Modern</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Satu platform terintegrasi untuk semua kebutuhan operasional warung Anda.
            </p>
          </motion.div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {solutions.map((solution, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${
                activeTab === index
                  ? 'bg-gray-900 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200'
              }`}
            >
              <solution.icon className={`w-4 h-4 ${activeTab === index ? 'text-white' : solution.color}`} />
              <span>{solution.title}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="relative min-h-[600px] lg:min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="grid lg:grid-cols-2 gap-0">
                {/* Text Content */}
                <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                  <div className={`w-14 h-14 ${solutions[activeTab].bg} rounded-2xl flex items-center justify-center mb-6`}>
                    {React.createElement(solutions[activeTab].icon, { className: `w-7 h-7 ${solutions[activeTab].color}` })}
                  </div>
                  
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">
                    {solutions[activeTab].title}
                  </h3>
                  <p className={`text-lg font-medium mb-6 bg-gradient-to-r ${solutions[activeTab].gradient} bg-clip-text text-transparent`}>
                    {solutions[activeTab].subtitle}
                  </p>
                  
                  <p className="text-gray-600 leading-relaxed mb-8 text-lg">
                    {solutions[activeTab].description}
                  </p>

                  <ul className="space-y-4 mb-10">
                    {solutions[activeTab].features.map((feature, idx) => (
                      <motion.li 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-start"
                      >
                        <div className={`mt-1 mr-4 w-6 h-6 rounded-full ${solutions[activeTab].bg} flex items-center justify-center flex-shrink-0`}>
                          <Check className={`w-3.5 h-3.5 ${solutions[activeTab].color}`} />
                        </div>
                        <span className="text-gray-700 font-medium">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <Button className="w-fit group">
                    Pelajari Lebih Lanjut
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>

                {/* Visual Content */}
                <div className="relative h-64 lg:h-auto overflow-hidden bg-gray-100">
                  <div className={`absolute inset-0 bg-gradient-to-br ${solutions[activeTab].gradient} opacity-10`}></div>
                  <img 
                    src={solutions[activeTab].image} 
                    alt={solutions[activeTab].title}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Floating Badge */}
                  <div className="absolute bottom-8 left-8 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/20 max-w-xs hidden md:block">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${solutions[activeTab].bg}`}>
                        <Zap className={`w-5 h-5 ${solutions[activeTab].color}`} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Efficiency Boost</p>
                        <p className="text-gray-900 font-bold">+45% Productivity</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
};
