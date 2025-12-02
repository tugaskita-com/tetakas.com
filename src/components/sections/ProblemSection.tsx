'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, PackageX, FileX, Users, AlertTriangle } from 'lucide-react';
import { Container } from '../ui/Container';

export const ProblemSection: React.FC = () => {
  const problems = [
    {
      icon: WifiOff,
      title: 'Internet Mati, Kasir Berhenti',
      description: 'Transaksi terhenti karena koneksi tidak stabil. Pelanggan menunggu lama, antrian mengular.',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-100',
      colSpan: 'lg:col-span-2',
    },
    {
      icon: PackageX,
      title: 'Stock Hilang',
      description: 'Stock berkurang tapi tidak tahu kemana. Bahan habis mendadak.',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-100',
      colSpan: 'lg:col-span-1',
    },
    {
      icon: FileX,
      title: 'Laporan Manual',
      description: 'Hitung untung-rugi pakai kalkulator. Rawan salah hitung dan pusing.',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-100',
      colSpan: 'lg:col-span-1',
    },
    {
      icon: Users,
      title: 'Karyawan Ribet',
      description: 'Absensi manual, hitung gaji repot. Konflik jadwal sering terjadi.',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-100',
      colSpan: 'lg:col-span-2',
    },
  ];

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      
      <Container className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-4 py-1.5 rounded-full mb-6 border border-red-100">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-bold">Masalah Umum</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
            Masalah yang Sering Dialami <br/> Pemilik Warung
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Kami paham betul tantangan yang Anda hadapi setiap hari dalam mengelola warung.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`${problem.colSpan} group`}
            >
              <div className={`h-full p-8 rounded-3xl border ${problem.borderColor} bg-white hover:shadow-xl transition-all duration-300 relative overflow-hidden`}>
                <div className={`absolute top-0 right-0 w-32 h-32 ${problem.bgColor} rounded-bl-full opacity-50 group-hover:scale-110 transition-transform duration-500`}></div>
                
                <div className="relative z-10">
                  <div className={`w-14 h-14 ${problem.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform duration-300`}>
                    <problem.icon className={`w-7 h-7 ${problem.color}`} />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                    {problem.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {problem.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <p className="text-xl text-gray-600 font-medium">
            Kenal dengan masalah-masalah di atas? <br className="md:hidden"/>
            <span className="text-primary-600 font-bold ml-1">TetaKas hadir untuk solusinya!</span>
          </p>
        </motion.div>
      </Container>
    </section>
  );
};
