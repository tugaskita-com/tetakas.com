'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { WifiOff, PackageX, FileX, Users } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';

export const ProblemSection: React.FC = () => {
  const problems = [
    {
      icon: WifiOff,
      title: 'Internet Mati, Kasir Berhenti',
      description: 'Transaksi terhenti karena koneksi tidak stabil. Pelanggan menunggu lama, antrian mengular.',
      color: 'text-red-500',
      bgColor: 'bg-red-50',
    },
    {
      icon: PackageX,
      title: 'Stock Hilang, Tidak Tercatat',
      description: 'Stock berkurang tapi tidak tahu kemana. Bahan habis mendadak, tidak ada peringatan.',
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
    },
    {
      icon: FileX,
      title: 'Laporan Keuangan Manual & Lama',
      description: 'Hitung untung-rugi pakai kalkulator. Laporan bulanan bikin pusing, rawan salah hitung.',
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50',
    },
    {
      icon: Users,
      title: 'Kelola Karyawan Ribet',
      description: 'Absensi manual, hitung gaji repot. Lupa siapa shift hari ini, konflik jadwal sering terjadi.',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Masalah yang Sering Dialami Pemilik Warung
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Kami paham betul tantangan yang Anda hadapi setiap hari dalam mengelola warung
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {problems.map((problem, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card hover className="h-full">
                <div className={`w-16 h-16 ${problem.bgColor} rounded-2xl flex items-center justify-center mb-4`}>
                  <problem.icon className={`w-8 h-8 ${problem.color}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {problem.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {problem.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-lg text-gray-700 font-medium">
            Kenal dengan masalah-masalah di atas?{' '}
            <span className="text-primary-600 font-bold">TetaKas hadir untuk solusinya!</span>
          </p>
        </motion.div>
      </Container>
    </section>
  );
};
