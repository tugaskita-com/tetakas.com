'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Package, BarChart3, Users, Check } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';

export const FeaturesSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      id: 0,
      label: 'Point of Sale',
      icon: ShoppingCart,
      features: [
        'Kasir cepat & mudah digunakan',
        'Multiple payment methods (Cash, Transfer, E-Wallet)',
        'Print & digital receipt',
        'Void transaction dengan approval',
        'Transaction history lengkap',
        'Custom discount & promo',
      ],
    },
    {
      id: 1,
      label: 'Inventory',
      icon: Package,
      features: [
        'Stock in/out tracking otomatis',
        'Stock opname berkala',
        'Low stock alerts real-time',
        'Supplier management (Phase 2)',
        'Cost calculation (HPP) otomatis',
        'Batch & expiry date tracking',
      ],
    },
    {
      id: 2,
      label: 'Reporting',
      icon: BarChart3,
      features: [
        'Sales reports harian, mingguan, bulanan',
        'Stock reports & movement',
        'Cashflow dashboard real-time',
        'Export to Excel/PDF',
        'Custom date range filtering',
        'Profit & loss analysis',
      ],
    },
    {
      id: 3,
      label: 'HRIS Lite',
      icon: Users,
      features: [
        'Employee database lengkap',
        'Shift management & scheduling',
        'Attendance tracking (clock in/out)',
        'Payroll calculation otomatis',
        'Performance reports',
        'Leave management (Phase 2)',
      ],
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Fitur Lengkap untuk Operasional Harian
          </h2>
          <p className="text-lg text-gray-600">
            Semua yang Anda butuhkan dalam satu platform
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-500 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-50 shadow-soft'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Features List */}
                <div>
                  <div className="flex items-center space-x-3 mb-6">
                    {React.createElement(tabs[activeTab].icon, {
                      className: 'w-8 h-8 text-primary-500',
                    })}
                    <h3 className="text-2xl font-bold text-gray-900">
                      {tabs[activeTab].label}
                    </h3>
                  </div>
                  <ul className="space-y-3">
                    {tabs[activeTab].features.map((feature, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start"
                      >
                        <Check className="w-5 h-5 text-success-500 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Visual Mockup */}
                <div className="flex items-center justify-center">
                  <div className="w-full h-64 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center">
                    {React.createElement(tabs[activeTab].icon, {
                      className: 'w-24 h-24 text-primary-300',
                    })}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  );
};
