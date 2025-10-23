'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Package, Users, Check } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';

export const SolutionSection: React.FC = () => {
  const solutions = [
    {
      icon: Smartphone,
      title: 'Offline-First POS',
      subtitle: 'Tetap Jalan Tanpa Internet',
      features: [
        'Transaksi offline tanpa gangguan',
        'Auto-sync saat internet kembali',
        'Tidak ada data loss',
        'Multi payment method',
      ],
      gradient: 'from-primary-500 to-orange-500',
    },
    {
      icon: Package,
      title: 'Kelola Stock Otomatis',
      subtitle: 'Stock Selalu Terpantau',
      features: [
        'Auto deduct saat transaksi',
        'Alert stock rendah',
        'Laporan stock real-time',
        'Hitung HPP otomatis',
      ],
      gradient: 'from-blue-500 to-secondary-800',
    },
    {
      icon: Users,
      title: 'Manajemen Karyawan',
      subtitle: 'Atur Shift & Gaji Mudah',
      features: [
        'Absensi digital',
        'Hitung gaji otomatis',
        'Atur shift dengan mudah',
        'Laporan kinerja karyawan',
      ],
      gradient: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <section id="fitur" className="py-20 bg-white">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            TetaKas: Solusi Lengkap untuk Warung Modern
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Satu platform untuk semua kebutuhan operasional warung Anda
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {solutions.map((solution, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <Card hover className="h-full">
                {/* Icon Header */}
                <div className={`w-16 h-16 bg-gradient-to-br ${solution.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg`}>
                  <solution.icon className="w-8 h-8 text-white" />
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {solution.title}
                </h3>
                <p className="text-primary-600 font-semibold mb-6">
                  {solution.subtitle}
                </p>

                {/* Features List */}
                <ul className="space-y-3">
                  {solution.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <Check className="w-5 h-5 text-success-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Mock Visual */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className={`h-32 bg-gradient-to-br ${solution.gradient} opacity-10 rounded-xl`}></div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
};
