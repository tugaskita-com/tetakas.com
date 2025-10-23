'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, DollarSign, TrendingUp } from 'lucide-react';
import { Container } from '../ui/Container';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      icon: FileText,
      title: 'Daftar & Setup',
      description: 'Isi data warung (5 menit)',
      details: ['Upload logo (opsional)', 'Tambah menu pertama', 'Atur kategori produk'],
      color: 'from-primary-500 to-orange-500',
    },
    {
      number: '02',
      icon: DollarSign,
      title: 'Mulai Transaksi',
      description: 'Interface kasir siap pakai',
      details: ['Tutorial interaktif', 'Langsung bisa digunakan', 'Support team siap membantu'],
      color: 'from-blue-500 to-secondary-800',
    },
    {
      number: '03',
      icon: TrendingUp,
      title: 'Pantau & Berkembang',
      description: 'Dashboard real-time',
      details: ['Laporan otomatis', 'Sync data aman', 'Insights untuk berkembang'],
      color: 'from-success-500 to-green-600',
    },
  ];

  return (
    <section className="py-20 bg-white">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Mulai dalam 3 Langkah Mudah
          </h2>
          <p className="text-lg text-gray-600">
            Dari daftar sampai transaksi pertama, hanya butuh 5 menit
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary-200 via-blue-200 to-success-200 -translate-y-1/2 -z-10"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative"
              >
                {/* Step number badge */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 lg:relative lg:top-0 lg:left-0 lg:translate-x-0 lg:mb-6">
                  <div className={`w-20 h-20 bg-gradient-to-br ${step.color} rounded-2xl flex items-center justify-center shadow-lg mx-auto`}>
                    <span className="text-3xl font-bold text-white">{step.number}</span>
                  </div>
                </div>

                {/* Card */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 pt-10 lg:pt-6 shadow-soft hover:shadow-medium transition-all border border-gray-100">
                  <step.icon className={`w-12 h-12 bg-gradient-to-br ${step.color} bg-clip-text text-transparent mb-4 mx-auto lg:mx-0`} />

                  <h3 className="text-xl font-bold text-gray-900 mb-2 text-center lg:text-left">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 font-medium mb-4 text-center lg:text-left">
                    {step.description}
                  </p>

                  <ul className="space-y-2">
                    {step.details.map((detail, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-center justify-center lg:justify-start">
                        <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mr-2"></span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
          className="text-center mt-12"
        >
          <p className="text-lg text-gray-700">
            <span className="font-bold text-primary-600">Gratis 7 hari trial!</span> Tidak perlu kartu kredit untuk memulai.
          </p>
        </motion.div>
      </Container>
    </section>
  );
};
