'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Package,
  TrendingUp,
  Layers,
  ArrowRight,
  Receipt,
  History,
  Zap,
  BarChart3
} from 'lucide-react';

interface DashboardContentProps {
  userName: string;
  userEmail: string;
  userRole: string;
  outletName: string;
  todayTransactions: number;
  todayRevenue: number;
  totalProducts: number;
  categoriesCount: number;
}

const StatCard = ({
  icon: Icon,
  title,
  value,
  subtitle,
  color,
  delay = 0
}: {
  icon: React.ElementType;
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all duration-300 border border-gray-100 group"
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${color} group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-sm text-gray-500">{subtitle}</p>
  </motion.div>
);

const QuickActionCard = ({
  href,
  icon: Icon,
  title,
  description,
  gradient,
  disabled = false,
  delay = 0
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
  gradient: string;
  disabled?: boolean;
  delay?: number;
}) => {
  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      className={`relative overflow-hidden bg-white rounded-2xl p-6 shadow-soft hover:shadow-strong transition-all duration-300 border border-gray-100 group ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      {/* Gradient background on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

      <div className="relative z-10">
        <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center justify-between">
          {title}
          {!disabled && (
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all duration-300" />
          )}
        </h3>

        <p className="text-sm text-gray-600">
          {description}
        </p>
      </div>
    </motion.div>
  );

  if (disabled) {
    return content;
  }

  return <a href={href}>{content}</a>;
};

export const DashboardContent: React.FC<DashboardContentProps> = ({
  userName,
  userEmail,
  userRole,
  outletName,
  todayTransactions,
  todayRevenue,
  totalProducts,
  categoriesCount,
}) => {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-3xl p-8 text-white shadow-strong relative overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-24 -mb-24"></div>

        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-3">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">
              Dashboard
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Selamat Datang, {userName}! 👋
          </h1>

          <p className="text-primary-100 text-lg mb-6">
            Kelola {outletName} dengan mudah dan efisien
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
              <p className="text-primary-100 mb-1">Email</p>
              <p className="font-semibold">{userEmail}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
              <p className="text-primary-100 mb-1">Role</p>
              <p className="font-semibold">{userRole}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/20">
              <p className="text-primary-100 mb-1">Outlet</p>
              <p className="font-semibold">{outletName}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics Grid */}
      <div>
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-2xl font-bold text-gray-900 mb-6 flex items-center"
        >
          <BarChart3 className="w-6 h-6 mr-2 text-primary-500" />
          Statistik Hari Ini
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={ShoppingCart}
            title="Transaksi Hari Ini"
            value={todayTransactions}
            subtitle={todayTransactions === 0 ? 'Belum ada transaksi' : `${todayTransactions} transaksi`}
            color="from-primary-500 to-primary-600"
            delay={0.1}
          />

          <StatCard
            icon={TrendingUp}
            title="Pendapatan Hari Ini"
            value={`Rp ${todayRevenue.toLocaleString('id-ID')}`}
            subtitle={todayRevenue === 0 ? 'Belum ada pendapatan' : 'Total hari ini'}
            color="from-success-500 to-success-600"
            delay={0.2}
          />

          <StatCard
            icon={Package}
            title="Total Produk"
            value={totalProducts}
            subtitle={totalProducts === 0 ? 'Belum ada produk' : `${totalProducts} produk aktif`}
            color="from-secondary-500 to-secondary-600"
            delay={0.3}
          />

          <StatCard
            icon={Layers}
            title="Kategori"
            value={categoriesCount}
            subtitle={categoriesCount === 0 ? 'Belum ada kategori' : `${categoriesCount} kategori`}
            color="from-purple-500 to-purple-600"
            delay={0.4}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="text-2xl font-bold text-gray-900 mb-6 flex items-center"
        >
          <Zap className="w-6 h-6 mr-2 text-primary-500" />
          Aksi Cepat
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <QuickActionCard
            href="/kasir"
            icon={Receipt}
            title="POS Kasir"
            description="Proses transaksi penjualan dengan cepat"
            gradient="from-primary-500 to-primary-600"
            delay={0.1}
          />

          <QuickActionCard
            href="/transactions"
            icon={History}
            title="Riwayat Transaksi"
            description="Lihat dan kelola semua transaksi"
            gradient="from-success-500 to-success-600"
            delay={0.2}
          />

          <QuickActionCard
            href="/menu"
            icon={Package}
            title="Manajemen Produk"
            description="Kelola menu, stok, dan kategori"
            gradient="from-secondary-500 to-secondary-600"
            delay={0.3}
          />
        </div>
      </div>

      {/* Help Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="bg-gradient-to-r from-blue-50 to-primary-50 rounded-2xl p-6 border border-blue-100"
      >
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-primary-500 rounded-xl">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Butuh Bantuan?
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Hubungi tim support kami untuk bantuan lebih lanjut atau lihat dokumentasi lengkap.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#"
                className="inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Lihat Dokumentasi
                <ArrowRight className="w-4 h-4 ml-1" />
              </a>
              <a
                href="#"
                className="inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Hubungi Support
                <ArrowRight className="w-4 h-4 ml-1" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
