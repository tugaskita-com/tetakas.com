'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Container } from '../ui/Container';
import { useInView } from '@/hooks/useInView';

const CountUp: React.FC<{ end: number; duration?: number; suffix?: string }> = ({
  end,
  duration = 2000,
  suffix = ''
}) => {
  const [count, setCount] = useState(0);
  const { ref, isInView } = useInView();

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [isInView, end, duration]);

  return (
    <span ref={ref}>
      {count.toLocaleString('id-ID')}{suffix}
    </span>
  );
};

export const SocialProofSection: React.FC = () => {
  const stats = [
    { value: 100, suffix: '+', label: 'Warung Aktif' },
    { value: 10000, suffix: '+', label: 'Transaksi per Hari' },
    { value: 99.9, suffix: '%', label: 'Uptime' },
    { value: 4.9, suffix: '/5', label: 'Rating Pengguna' },
  ];

  return (
    <section className="py-20 bg-white border-y border-gray-100">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Dipercaya oleh Warung di Seluruh Indonesia
          </h2>
          <p className="text-lg text-gray-600">
            Bergabung dengan ratusan pemilik warung yang sudah berkembang bersama TetaKas
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent mb-2">
                <CountUp end={stat.value} suffix={stat.suffix} />
              </div>
              <p className="text-gray-600 font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Logo Grid Placeholder */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 pt-12 border-t border-gray-200"
        >
          <p className="text-center text-gray-500 mb-8 text-sm uppercase tracking-wider font-semibold">
            Melayani berbagai jenis usaha
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {['Warteg', 'RM Padang', 'Kafe', 'Warung Kopi'].map((type, index) => (
              <div
                key={index}
                className="flex items-center justify-center h-20 bg-gray-50 rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all"
              >
                <span className="text-lg font-semibold text-gray-600">{type}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </Container>
    </section>
  );
};
