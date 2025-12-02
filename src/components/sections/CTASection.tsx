'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Zap } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export const CTASection: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-white">
      {/* Background with gradient and pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-orange-50 z-0"></div>
      
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-200/30 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none"></div>

      <Container className="relative z-10">
        <div className="max-w-5xl mx-auto bg-white/60 backdrop-blur-lg rounded-3xl p-8 md:p-16 border border-white/50 shadow-xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-primary-100 text-primary-700 px-4 py-1.5 rounded-full mb-8 border border-primary-200">
              <Zap className="w-4 h-4 fill-current" />
              <span className="text-sm font-medium">Promo Spesial Hari Ini</span>
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
              Siap Bikin Warung Anda <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-orange-500">
                Lebih Modern & Untung?
              </span>
            </h2>
            
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Gabung dengan 100+ pemilik warung cerdas lainnya. Coba gratis sekarang, batalkan kapan saja jika tidak cocok.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button
                variant="default"
                size="lg"
                className="h-14 px-8 text-lg bg-primary-600 hover:bg-primary-500 border-0 shadow-lg shadow-primary-600/30"
              >
                Mulai Gratis 7 Hari
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-14 px-8 text-lg border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900 bg-white"
              >
                Jadwalkan Demo
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-gray-600 text-sm md:text-base">
              <div className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                <span>Tanpa Kartu Kredit</span>
              </div>
              <div className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                <span>Setup Instan</span>
              </div>
              <div className="flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                <span>Data Aman & Private</span>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};
