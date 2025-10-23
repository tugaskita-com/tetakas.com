'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { Container } from '../ui/Container';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Apakah TetaKas bisa digunakan tanpa internet?',
      answer: 'Ya! TetaKas dirancang dengan teknologi offline-first. Artinya, Anda tetap bisa melakukan transaksi, mencatat penjualan, dan mengakses data meskipun tidak ada koneksi internet. Data akan otomatis tersinkronisasi saat internet kembali tersedia.',
    },
    {
      question: 'Berapa lama proses setup TetaKas?',
      answer: 'Setup TetaKas sangat cepat! Anda hanya perlu 5-10 menit untuk mengisi data warung, menambahkan menu/produk pertama, dan sistem sudah siap digunakan. Kami juga menyediakan tutorial interaktif untuk membantu Anda.',
    },
    {
      question: 'Apakah data saya aman?',
      answer: 'Sangat aman! Data Anda tersimpan secara lokal di device Anda dan juga di-backup ke cloud dengan enkripsi. Kami menggunakan server di Indonesia dan mematuhi standar keamanan data yang ketat.',
    },
    {
      question: 'Bisakah saya cancel kapan saja?',
      answer: 'Tentu saja! Tidak ada kontrak jangka panjang. Anda bisa cancel subscription kapan saja tanpa penalti. Data Anda akan tetap bisa di-export sebelum cancel.',
    },
    {
      question: 'Perangkat apa yang didukung?',
      answer: 'TetaKas dapat dijalankan di berbagai perangkat: smartphone Android, tablet, iPad, laptop, dan PC. Yang penting ada browser modern (Chrome, Firefox, Safari, atau Edge). Kami juga mendukung PWA (Progressive Web App) untuk pengalaman seperti aplikasi native.',
    },
    {
      question: 'Apakah ada biaya setup atau instalasi?',
      answer: 'Tidak ada biaya setup atau instalasi! Semua paket sudah termasuk setup gratis. Tim support kami juga siap membantu Anda via WhatsApp jika ada kendala.',
    },
    {
      question: 'Bagaimana cara maintenance dan sync data?',
      answer: 'Maintenance dilakukan otomatis di background. Untuk sync data, TetaKas akan otomatis mensinkronisasi data saat terdeteksi koneksi internet. Anda juga bisa melakukan manual sync kapan saja dengan satu klik.',
    },
    {
      question: 'Apakah bisa untuk multiple outlet?',
      answer: 'Bisa! Untuk multiple outlet, Anda bisa menggunakan paket Premium yang mendukung multi-outlet management dengan sinkronisasi data antar cabang. Hubungi sales kami untuk info lebih lanjut.',
    },
    {
      question: 'Bagaimana cara mendapatkan support?',
      answer: 'Kami menyediakan support via WhatsApp di jam kerja (09:00 - 17:00 WIB). Untuk paket Business dan Premium, Anda mendapatkan priority support. Kami juga punya dokumentasi lengkap dan video tutorial.',
    },
    {
      question: 'Apakah bisa print struk/receipt?',
      answer: 'Bisa! TetaKas mendukung berbagai printer thermal bluetooth dan USB. Anda juga bisa menggunakan digital receipt yang dikirim via WhatsApp atau email. Receipt bisa di-custom dengan logo warung Anda.',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="tentang" className="py-20 bg-gradient-to-b from-white to-gray-50">
      <Container size="md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-lg text-gray-600">
            Ada pertanyaan? Kami punya jawabannya
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full bg-white rounded-xl p-6 text-left hover:shadow-md transition-all border border-gray-100"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 pr-8">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0">
                    {openIndex === index ? (
                      <Minus className="w-6 h-6 text-primary-500" />
                    ) : (
                      <Plus className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="text-gray-600 mt-4 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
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
          <p className="text-gray-600 mb-4">Masih ada pertanyaan lain?</p>
          <a
            href="#kontak"
            className="inline-flex items-center text-primary-600 font-semibold hover:text-primary-700 transition-colors"
          >
            Hubungi Kami
            <span className="ml-2">→</span>
          </a>
        </motion.div>
      </Container>
    </section>
  );
};
