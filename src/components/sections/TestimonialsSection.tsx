'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';

export const TestimonialsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = [
    {
      name: 'Pak Budi Santoso',
      business: 'Warteg Berkah, Mojokerto',
      role: 'Pemilik Warung',
      quote: 'TetaKas mengubah cara saya kelola warung. Sekarang semua tercatat rapi dan saya bisa pantau dari rumah! Yang paling penting, kasir tetap jalan meskipun internet sering mati.',
      rating: 5,
      initials: 'BS',
      color: 'bg-primary-500',
    },
    {
      name: 'Ibu Siti Rahayu',
      business: 'RM Padang Sederhana, Surabaya',
      role: 'Pemilik Usaha',
      quote: 'Dulu saya selalu bingung stock mana yang habis. Sekarang dengan TetaKas, semua ter-update otomatis. Alert stock rendah sangat membantu! Omset naik 30% karena tidak ada lagi kehabisan stock.',
      rating: 5,
      initials: 'SR',
      color: 'bg-blue-500',
    },
    {
      name: 'Mas Agus Wibowo',
      business: 'Kafe Kopi Nusantara, Malang',
      role: 'Owner Kafe',
      quote: 'Setup cepat, gampang dipake, dan yang penting karyawan saya langsung bisa pakai tanpa training lama. Fitur offline-nya game changer banget! Highly recommended!',
      rating: 5,
      initials: 'AW',
      color: 'bg-purple-500',
    },
    {
      name: 'Pak Hendra Gunawan',
      business: 'Warteg Sejahtera, Jakarta',
      role: 'Pemilik Warung',
      quote: 'Harga terjangkau, fitur lengkap. Support team-nya juga responsif banget. Paling suka fitur laporan otomatis, jadi bisa lihat untung rugi setiap hari tanpa ribet.',
      rating: 5,
      initials: 'HG',
      color: 'bg-green-500',
    },
    {
      name: 'Ibu Dewi Lestari',
      business: 'Warung Makan Bu Dewi, Bandung',
      role: 'Pemilik Usaha',
      quote: 'Awalnya ragu pakai sistem digital, tapi ternyata TetaKas mudah banget! Anak saya yang bantu setup, sekarang saya bisa pakai sendiri. Tidak perlu takut internet mati karena tetap bisa transaksi.',
      rating: 5,
      initials: 'DL',
      color: 'bg-pink-500',
    },
    {
      name: 'Mas Rudi Hermawan',
      business: 'Warung Kopi Samping Kampus, Yogyakarta',
      role: 'Owner Warung Kopi',
      quote: 'Fitur HRIS-nya sangat membantu atur shift karyawan. Gaji langsung di-calculate otomatis. Hemat waktu banget! Sekarang fokus saya bisa ke develop menu baru.',
      rating: 5,
      initials: 'RH',
      color: 'bg-orange-500',
    },
  ];

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-20 bg-white">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Apa Kata Pemilik Warung?
          </h2>
          <p className="text-lg text-gray-600">
            Dengarkan pengalaman mereka yang sudah merasakan manfaat TetaKas
          </p>
        </motion.div>

        {/* Main testimonial carousel */}
        <div className="relative max-w-4xl mx-auto mb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="relative">
                <Quote className="absolute top-6 right-6 w-12 h-12 text-gray-200" />

                <div className="flex flex-col md:flex-row gap-6">
                  {/* Avatar */}
                  <div className="flex-shrink-0 mx-auto md:mx-0">
                    <div className={`w-24 h-24 ${testimonials[activeIndex].color} rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                      {testimonials[activeIndex].initials}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    {/* Stars */}
                    <div className="flex gap-1 mb-4 justify-center md:justify-start">
                      {[...Array(testimonials[activeIndex].rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>

                    {/* Quote */}
                    <p className="text-lg text-gray-700 mb-6 leading-relaxed italic">
                      &ldquo;{testimonials[activeIndex].quote}&rdquo;
                    </p>

                    {/* Author info */}
                    <div className="text-center md:text-left">
                      <p className="font-bold text-gray-900 text-lg">
                        {testimonials[activeIndex].name}
                      </p>
                      <p className="text-primary-600 font-medium">
                        {testimonials[activeIndex].business}
                      </p>
                      <p className="text-gray-500 text-sm">
                        {testimonials[activeIndex].role}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Navigation arrows */}
          <button
            onClick={prevTestimonial}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <button
            onClick={nextTestimonial}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Dots indicator */}
        <div className="flex justify-center gap-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === activeIndex
                  ? 'bg-primary-500 w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </Container>
    </section>
  );
};
