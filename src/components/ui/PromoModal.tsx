'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Star, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

interface PromoModalProps {
  promoData?: {
    name: string;
    price: string;
    originalPrice?: string;
    popular: boolean;
    description: string;
    features: string[];
    cta: string;
    discount?: string;
  };
}

export const PromoModal: React.FC<PromoModalProps> = ({ promoData }) => {
  const [isOpen, setIsOpen] = useState(false);

  const defaultPromoData = {
    name: 'Business',
    price: '250,000',
    originalPrice: '350,000',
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
    cta: 'Mulai Business Sekarang',
    discount: '30% OFF',
  };

  const promo = promoData || defaultPromoData;

  useEffect(() => {
    const lastShown = localStorage.getItem('promoModalLastShown');
    const today = new Date().toDateString();

    if (lastShown !== today) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem('promoModalLastShown', today);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleCTA = () => {
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={handleClose}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="pointer-events-auto w-full max-w-md"
            >
              <Card className="relative overflow-hidden border-2 border-primary-500 shadow-2xl">
                {/* Close Button */}
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>

                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary-500 via-orange-500 to-red-500 opacity-10" />
                <motion.div
                  animate={{
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary-400 to-orange-400 rounded-full opacity-20 blur-3xl"
                />
                <motion.div
                  animate={{
                    rotate: [360, 0],
                  }}
                  transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-tr from-orange-400 to-red-400 rounded-full opacity-20 blur-3xl"
                />

                <div className="relative p-8">
                  {/* Header with Badge */}
                  <div className="flex items-center justify-center mb-4">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring' }}
                      className="bg-gradient-to-r from-primary-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center space-x-2"
                    >
                      <Sparkles className="w-4 h-4 fill-current" />
                      <span>PENAWARAN SPESIAL</span>
                      <Sparkles className="w-4 h-4 fill-current" />
                    </motion.div>
                  </div>

                  {/* Discount Badge */}
                  {promo.discount && (
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="absolute top-8 left-0 bg-red-500 text-white px-6 py-2 font-bold text-lg shadow-lg"
                      style={{ clipPath: 'polygon(0 0, 100% 0, 90% 100%, 0% 100%)' }}
                    >
                      {promo.discount}
                    </motion.div>
                  )}

                  {/* Title */}
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center mb-6 mt-8"
                  >
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <TrendingUp className="w-6 h-6 text-primary-500" />
                      <h2 className="text-3xl font-bold text-gray-900">
                        Paket {promo.name}
                      </h2>
                      <Star className="w-6 h-6 text-orange-500 fill-current" />
                    </div>
                    <p className="text-gray-600">{promo.description}</p>
                  </motion.div>

                  {/* Price */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4, type: 'spring' }}
                    className="text-center mb-6"
                  >
                    {promo.originalPrice && (
                      <div className="text-gray-400 line-through text-lg mb-1">
                        Rp {promo.originalPrice}/bulan
                      </div>
                    )}
                    <div className="flex items-baseline justify-center">
                      <span className="text-gray-600 text-xl">Rp</span>
                      <span className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-orange-600 bg-clip-text text-transparent mx-2">
                        {promo.price}
                      </span>
                      <span className="text-gray-600 text-xl">/bulan</span>
                    </div>
                    <p className="text-sm text-success-600 font-semibold mt-2">
                      Hemat Rp {parseInt(promo.originalPrice || '0').toLocaleString('id-ID')} per bulan!
                    </p>
                  </motion.div>

                  {/* Features */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gray-50 rounded-xl p-6 mb-6"
                  >
                    <ul className="space-y-3">
                      {promo.features.map((feature, idx) => (
                        <motion.li
                          key={idx}
                          initial={{ x: -10, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.6 + idx * 0.05 }}
                          className="flex items-start"
                        >
                          <Check className="w-5 h-5 text-success-500 mr-3 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700">{feature}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>

                  {/* CTA Button */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full text-lg font-bold shadow-lg hover:shadow-xl transition-shadow"
                      onClick={handleCTA}
                    >
                      {promo.cta}
                    </Button>
                    <p className="text-center text-sm text-gray-500 mt-3">
                      Gratis 7 hari trial • Tidak ada kontrak
                    </p>
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
