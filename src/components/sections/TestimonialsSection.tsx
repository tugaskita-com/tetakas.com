'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Container } from '../ui/Container';

export const TestimonialsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = [
    {
      name: 'Pak Budi Santoso',
      business: 'Warteg Berkah, Mojokerto',
      role: 'Pemilik Warung',
      quote: 'TetaKas mengubah cara saya kelola warung. Sekarang semua tercatat rapi dan saya bisa pantau dari rumah! Yang paling penting, kasir tetap jalan meskipun internet sering mati.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    {
      name: 'Ibu Siti Rahayu',
      business: 'RM Padang Sederhana, Surabaya',
      role: 'Pemilik Usaha',
      quote: 'Dulu saya selalu bingung stock mana yang habis. Sekarang dengan TetaKas, semua ter-update otomatis. Alert stock rendah sangat membantu! Omset naik 30% karena tidak ada lagi kehabisan stock.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    {
      name: 'Mas Agus Wibowo',
      business: 'Kafe Kopi Nusantara, Malang',
      role: 'Owner Kafe',
      quote: 'Setup cepat, gampang dipake, dan yang penting karyawan saya langsung bisa pakai tanpa training lama. Fitur offline-nya game changer banget! Highly recommended!',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
  ];

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Auto-advance
  useEffect(() => {
    const timer = setInterval(nextTestimonial, 8000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 bg-white overflow-hidden">
      <Container>
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          {/* Left Side: Header & Controls */}
          <div className="lg:w-1/3 text-center lg:text-left">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-primary-600 font-semibold tracking-wide uppercase text-sm"
            >
              Testimoni
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-6"
            >
              Kata Mereka Tentang TetaKas
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-600 mb-8"
            >
              Ribuan pemilik usaha telah mempercayakan operasional bisnis mereka kepada kami.
            </motion.p>
            
            <div className="flex justify-center lg:justify-start gap-4">
              <button
                onClick={prevTestimonial}
                className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 hover:border-primary-500 hover:text-primary-500 transition-all"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextTestimonial}
                className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 hover:border-primary-500 hover:text-primary-500 transition-all"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Right Side: Testimonial Card */}
          <div className="lg:w-2/3 w-full relative">
            <div className="absolute -top-10 -left-10 text-gray-100">
              <Quote className="w-32 h-32 opacity-50" />
            </div>
            
            <div className="relative overflow-hidden min-h-[300px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5 }}
                  className="bg-gray-50 rounded-3xl p-8 md:p-12 relative z-10"
                >
                  <div className="flex gap-1 mb-6">
                    {[...Array(testimonials[activeIndex].rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  
                  <blockquote className="text-xl md:text-2xl text-gray-900 font-medium leading-relaxed mb-8">
                    &ldquo;{testimonials[activeIndex].quote}&rdquo;
                  </blockquote>
                  
                  <div className="flex items-center gap-4">
                    <img 
                      src={testimonials[activeIndex].image} 
                      alt={testimonials[activeIndex].name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                    />
                    <div>
                      <div className="font-bold text-gray-900">{testimonials[activeIndex].name}</div>
                      <div className="text-sm text-gray-600">{testimonials[activeIndex].business}</div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
