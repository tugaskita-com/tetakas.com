'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export const PricingSection: React.FC = () => {
  const tiers = [
    {
      name: 'Basic',
      price: '150,000',
      popular: false,
      description: 'Cocok untuk warung kecil yang baru mulai',
      features: [
        'POS + Menu Management',
        'Laporan Dasar',
        '1 User / Kasir',
        'Offline Mode',
        'Cloud Backup',
        'Support via WhatsApp',
      ],
      cta: 'Pilih Basic',
    },
    {
      name: 'Business',
      price: '250,000',
      popular: true,
      description: 'Paling populer untuk warung yang berkembang',
      features: [
        'Semua fitur Basic',
        'Inventory Management',
        'HRIS Lite',
        'Multi-user (3 kasir)',
        'Advanced Reports',
        'Priority Support',
        'Custom Receipt',
      ],
      cta: 'Mulai Business',
    },
    {
      name: 'Premium',
      price: '400,000',
      popular: false,
      description: 'Untuk warung dengan multiple outlet',
      features: [
        'Semua fitur Business',
        'Multi-outlet Management',
        'Unlimited Users',
        'API Access',
        'Custom Reports',
        'Dedicated Support',
        'Training & Onboarding',
      ],
      cta: 'Hubungi Sales',
    },
  ];

  return (
    <section id="harga" className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Harga Transparan, Tanpa Biaya Tersembunyi
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Pilih paket yang sesuai dengan kebutuhan warung Anda. Semua paket sudah termasuk offline mode!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {tiers.map((tier, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {tier.popular && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-current" />
                  <span>PALING POPULER</span>
                </div>
              )}

              <Card
                hover
                className={`h-full ${
                  tier.popular
                    ? 'border-2 border-primary-500 shadow-medium scale-105'
                    : ''
                }`}
              >
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {tier.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">{tier.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-gray-600">Rp</span>
                    <span className="text-4xl font-bold text-gray-900 mx-1">
                      {tier.price}
                    </span>
                    <span className="text-gray-600">/bulan</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <Check className="w-5 h-5 text-success-500 mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={tier.popular ? 'primary' : 'outline'}
                  size="lg"
                  className="w-full"
                >
                  {tier.cta}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Benefits footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
        >
          {[
            'Gratis 7 hari trial',
            'Tidak ada kontrak',
            'Cancel kapan saja',
            'Setup gratis',
          ].map((benefit, index) => (
            <div
              key={index}
              className="flex items-center justify-center space-x-2 text-gray-700"
            >
              <Check className="w-5 h-5 text-success-500 flex-shrink-0" />
              <span className="text-sm font-medium">{benefit}</span>
            </div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
};
