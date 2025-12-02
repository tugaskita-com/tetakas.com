'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, DollarSign, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      icon: FileText,
      title: 'Daftar & Setup',
      description: 'Isi data warung (5 menit)',
      details: ['Upload logo (opsional)', 'Tambah menu pertama', 'Atur kategori produk'],
      color: 'text-primary-600',
      bg: 'bg-primary-50',
      border: 'border-primary-100',
    },
    {
      number: '02',
      icon: DollarSign,
      title: 'Mulai Transaksi',
      description: 'Interface kasir siap pakai',
      details: ['Tutorial interaktif', 'Langsung bisa digunakan', 'Support team siap membantu'],
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
    {
      number: '03',
      icon: TrendingUp,
      title: 'Pantau & Berkembang',
      description: 'Dashboard real-time',
      details: ['Laporan otomatis', 'Sync data aman', 'Insights untuk berkembang'],
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-100',
    },
  ];

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
            Mulai dalam <span className="text-primary-600">3 Langkah Mudah</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Dari daftar sampai transaksi pertama, hanya butuh 5 menit. Tanpa instalasi ribet.
          </p>
        </motion.div>

        <div className="relative">
          {/* Connecting Line */}
          <div className="hidden lg:block absolute top-12 left-[16%] right-[16%] h-1 bg-gray-100 -z-10">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-200 via-blue-200 to-green-200 opacity-50"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative group"
              >
                {/* Step Number Badge */}
                <div className="flex justify-center mb-8">
                  <div className={`w-24 h-24 rounded-full bg-white border-4 ${step.border} flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300 relative`}>
                    <div className={`absolute inset-2 rounded-full ${step.bg} opacity-50`}></div>
                    <span className={`text-3xl font-bold ${step.color} relative z-10`}>{step.number}</span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 text-center relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${index === 0 ? 'from-primary-400 to-primary-600' : index === 1 ? 'from-blue-400 to-blue-600' : 'from-green-400 to-green-600'}`}></div>
                  
                  <div className={`w-16 h-16 mx-auto ${step.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300`}>
                    <step.icon className={`w-8 h-8 ${step.color}`} />
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 font-medium mb-6">
                    {step.description}
                  </p>

                  <div className="space-y-3 text-left bg-gray-50 p-4 rounded-xl">
                    {step.details.map((detail, idx) => (
                      <div key={idx} className="flex items-start">
                        <CheckCircle2 className={`w-5 h-5 ${step.color} mr-3 flex-shrink-0 mt-0.5`} />
                        <span className="text-sm text-gray-600">{detail}</span>
                      </div>
                    ))}
                  </div>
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
          className="text-center mt-16"
        >
          <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-primary-500/20">
            Mulai Sekarang - Gratis!
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <p className="mt-4 text-sm text-gray-500">
            Tidak perlu kartu kredit. Setup instan.
          </p>
        </motion.div>
      </Container>
    </section>
  );
};
