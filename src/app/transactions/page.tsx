'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/badge';
import { VoidTransactionModal } from '@/components/transactions/VoidTransactionModal';
import * as XLSX from 'xlsx';
import {
  Search,
  Download,
  Eye,
  Filter,
  ChevronLeft,
  ChevronRight,
  Receipt,
  TrendingUp,
  CreditCard,
  Calendar,
  X,
  Wallet,
  FileSpreadsheet,
  Ban,
} from 'lucide-react';

interface Transaction {
  id: string;
  transactionCode: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentAmount: number;
  changeAmount: number;
  customerName?: string;
  notes?: string;
  status?: string;
  createdAt: string;
  cashier: {
    id: string;
    name: string;
    email: string;
  };
  items: Array<{
    id: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    menuItem: {
      id: string;
      name: string;
      imageUrl?: string;
    };
  }>;
}

const paymentMethodLabels: Record<string, string> = {
  CASH: 'Tunai',
  QRIS: 'QRIS',
  DEBIT_CARD: 'Debit',
  CREDIT_CARD: 'Kredit',
  E_WALLET: 'E-Wallet',
  BANK_TRANSFER: 'Transfer',
};

const paymentMethodColors: Record<string, string> = {
  CASH: 'bg-green-100 text-green-800',
  QRIS: 'bg-blue-100 text-blue-800',
  DEBIT_CARD: 'bg-purple-100 text-purple-800',
  CREDIT_CARD: 'bg-orange-100 text-orange-800',
  E_WALLET: 'bg-cyan-100 text-cyan-800',
  BANK_TRANSFER: 'bg-indigo-100 text-indigo-800',
};

export default function TransactionsPage() {
  const { status } = useSession();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [transactionToVoid, setTransactionToVoid] = useState<any>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const limit = 20;

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Fetch transactions
  useEffect(() => {
    fetchTransactions();
  }, [status, selectedPaymentMethod, startDate, endDate, currentPage]);

  const fetchTransactions = async () => {
    if (status !== 'authenticated') return;

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', limit.toString());
      params.set('offset', ((currentPage - 1) * limit).toString());

      if (selectedPaymentMethod) {
        params.set('paymentMethod', selectedPaymentMethod);
      }

      if (startDate && endDate) {
        params.set('startDate', new Date(startDate).toISOString());
        params.set('endDate', new Date(endDate).toISOString());
      }

      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();

      if (data.success) {
        setTransactions(data.data);
        setTotalTransactions(data.pagination.total);
        setHasMore(data.pagination.hasMore);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter by search
  const filteredTransactions = transactions.filter(t => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      t.transactionCode.toLowerCase().includes(query) ||
      t.cashier.name.toLowerCase().includes(query)
    );
  });

  // Calculate stats
  const totalRevenue = filteredTransactions.reduce((sum, t) => sum + Number(t.totalAmount), 0);
  const totalDiscount = filteredTransactions.reduce((sum, t) => sum + Number(t.discountAmount), 0);

  // Format date
  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  };

  // View detail
  const handleViewDetail = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailModal(true);
  };

  // Export CSV - fetch all data matching filters
  const handleExportCSV = async () => {
    try {
      // Build query params for ALL data (no pagination)
      const params = new URLSearchParams();
      params.set('limit', '10000'); // Large number to get all transactions
      params.set('offset', '0');

      if (selectedPaymentMethod) {
        params.set('paymentMethod', selectedPaymentMethod);
      }

      if (startDate && endDate) {
        params.set('startDate', new Date(startDate).toISOString());
        params.set('endDate', new Date(endDate).toISOString());
      }

      // Fetch all transactions matching filters
      const res = await fetch(`/api/transactions?${params.toString()}`);
      const data = await res.json();

      if (!data.success) {
        alert('Gagal mengambil data transaksi');
        return;
      }

      let allTransactions = data.data;

      // Apply client-side search filter if exists
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        allTransactions = allTransactions.filter((t: Transaction) =>
          t.transactionCode.toLowerCase().includes(query) ||
          t.cashier.name.toLowerCase().includes(query)
        );
      }

      // Create CSV
      const headers = [
        'Kode Transaksi',
        'Tanggal',
        'Total',
        'Metode Bayar',
        'Pelanggan',
        'Kasir',
      ];

      const rows = allTransactions.map((t: Transaction) => [
        t.transactionCode,
        formatDate(t.createdAt),
        t.totalAmount,
        paymentMethodLabels[t.paymentMethod],
        t.customerName || "-",
        t.cashier.name,
      ]);

      const csv = [
        headers.join(','),
        ...rows.map((row: (string | number)[]) => row.join(',')),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal export CSV');
    }
  };

  // Export Excel (XLSX) - fetch all data matching filters
  const handleExportExcel = async () => {
    try {
      // Build query params for ALL data (no pagination)
      const params = new URLSearchParams();
      params.set('limit', '10000'); // Large number to get all transactions
      params.set('offset', '0');

      if (selectedPaymentMethod) {
        params.set('paymentMethod', selectedPaymentMethod);
      }

      if (startDate && endDate) {
        params.set('startDate', new Date(startDate).toISOString());
        params.set('endDate', new Date(endDate).toISOString());
      }

      // Fetch all transactions matching filters
      const res = await fetch(`/api/transactions?${params.toString()}`);
      const data = await res.json();

      if (!data.success) {
        alert('Gagal mengambil data transaksi');
        return;
      }

      let allTransactions = data.data;

      // Apply client-side search filter if exists
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        allTransactions = allTransactions.filter((t: Transaction) =>
          t.transactionCode.toLowerCase().includes(query) ||
          t.cashier.name.toLowerCase().includes(query)
        );
      }

      // Prepare data for Excel
      const excelData = allTransactions.map((t: Transaction) => ({
        'Kode Transaksi': t.transactionCode,
        'Tanggal': formatDate(t.createdAt),
        'Subtotal': Number(t.subtotal),
        'Diskon': Number(t.discountAmount),
        'Pajak': Number(t.taxAmount),
        'Total': Number(t.totalAmount),
        'Metode Bayar': paymentMethodLabels[t.paymentMethod],
        'Jumlah Bayar': Number(t.paymentAmount),
        'Kembalian': Number(t.changeAmount),
        'Pelanggan': t.customerName || "-",
        'Kasir': t.cashier.name,
        'Catatan': t.notes || "-",
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(excelData);

      // Set column widths
      const colWidths = [
        { wch: 20 }, // Kode Transaksi
        { wch: 18 }, // Tanggal
        { wch: 15 }, // Subtotal
        { wch: 12 }, // Diskon
        { wch: 12 }, // Pajak
        { wch: 15 }, // Total
        { wch: 15 }, // Metode Bayar
        { wch: 15 }, // Jumlah Bayar
        { wch: 12 }, // Kembalian
        { wch: 20 }, // Pelanggan
        { wch: 20 }, // Kasir
        { wch: 30 }, // Catatan
      ];
      worksheet['!cols'] = colWidths;

      // Create workbook and add worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi');

      // Generate file name with date
      const fileName = `Transaksi-${new Date().toISOString().slice(0, 10)}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Export Excel error:', error);
      alert('Gagal export Excel');
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSelectedPaymentMethod('');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-20 shadow-soft">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                Riwayat Transaksi
              </h1>
              <p className="text-sm text-gray-600">
                Total <span className="font-semibold">{totalTransactions}</span> transaksi
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/kasir')}
                className="hover:border-primary-500 hover:text-primary-500 transition-colors"
              >
                POS Kasir
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
                className="hover:border-primary-500 hover:text-primary-500 transition-colors"
              >
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 relative z-10">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600">
                <Receipt className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Total Transaksi</h3>
            <p className="text-3xl font-bold text-gray-900">
              {filteredTransactions.length}
            </p>
            <p className="text-sm text-gray-500 mt-1">Transaksi ditampilkan</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-success-500 to-success-600">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Total Pendapatan</h3>
            <p className="text-3xl font-bold bg-gradient-to-r from-success-500 to-success-600 bg-clip-text text-transparent">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </p>
            <p className="text-sm text-gray-500 mt-1">Pendapatan kotor</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-red-600">
                <Wallet className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">Total Diskon</h3>
            <p className="text-3xl font-bold text-gray-900">
              Rp {totalDiscount.toLocaleString('id-ID')}
            </p>
            <p className="text-sm text-gray-500 mt-1">Diskon diberikan</p>
          </motion.div>
        </div>

        {/* Filters */}
        <Card className="mb-6 shadow-soft border-gray-200 bg-white">
          <CardHeader className="bg-gradient-to-r from-primary-50 to-orange-50 border-b border-primary-100">
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <Filter size={20} className="text-primary-500" />
              Filter & Pencarian
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={18} />
                <Input
                  type="text"
                  placeholder="Cari kode/pelanggan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                />
              </div>

              {/* Payment Method */}
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={18} />
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm pl-10 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-opacity-20 transition-all"
                >
                  <option value="">Semua Metode</option>
                  <option value="CASH">Tunai</option>
                  <option value="QRIS">QRIS</option>
                  <option value="DEBIT_CARD">Debit</option>
                  <option value="E_WALLET">E-Wallet</option>
                </select>
              </div>

              {/* Date Range */}
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={18} />
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="Tanggal Mulai"
                  className="pl-10 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                />
              </div>

              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" size={18} />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  placeholder="Tanggal Akhir"
                  className="pl-10 border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="hover:border-red-500 hover:text-red-500 hover:bg-red-50 transition-all"
              >
                <X className="mr-2" size={16} />
                Reset Filter
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition-all"
              >
                <Download className="mr-2" size={16} />
                Export CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportExcel}
                className="hover:border-success-500 hover:text-success-500 hover:bg-success-50 transition-all"
              >
                <FileSpreadsheet className="mr-2" size={16} />
                Export Excel
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="shadow-soft border-gray-200 bg-white">
            <CardHeader className="bg-gradient-to-r from-primary-50 to-orange-50 border-b border-primary-100">
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <Receipt size={20} className="text-primary-500" />
                Daftar Transaksi
              </CardTitle>
            </CardHeader>
            <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 mb-4">
                  <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="text-gray-600 font-medium">Memuat transaksi...</p>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <Receipt className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600 font-medium mb-1">Tidak ada transaksi ditemukan</p>
                <p className="text-sm text-gray-500">Coba ubah filter pencarian Anda</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Kode Transaksi
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Tanggal
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Metode
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Pelanggan
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Kasir
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {filteredTransactions.map((transaction, index) => (
                      <motion.tr
                        key={transaction.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="hover:bg-primary-50/50 transition-colors"
                      >
                        <td className="px-4 py-4 text-sm font-semibold text-gray-900">
                          {transaction.transactionCode}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {formatDate(transaction.createdAt)}
                        </td>
                        <td className="px-4 py-4 text-sm font-bold bg-gradient-to-r from-success-600 to-success-500 bg-clip-text text-transparent">
                          Rp {transaction.totalAmount.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <Badge className={`${paymentMethodColors[transaction.paymentMethod]} border-0`}>
                            {paymentMethodLabels[transaction.paymentMethod]}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {transaction.customerName || "-"}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {transaction.cashier.name}
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetail(transaction)}
                              className="hover:bg-primary-100 hover:text-primary-700 transition-all"
                            >
                              <Eye size={16} className="mr-1" />
                              Detail
                            </Button>
                            {transaction.status !== 'VOIDED' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setTransactionToVoid({
                                    id: parseInt(transaction.id),
                                    transactionCode: transaction.transactionCode,
                                    totalAmount: transaction.totalAmount,
                                    transactionDate: transaction.createdAt,
                                  });
                                  setShowVoidModal(true);
                                }}
                                className="hover:bg-red-100 hover:text-red-700 transition-all text-red-600"
                              >
                                <Ban size={16} className="mr-1" />
                                Void
                              </Button>
                            )}
                            {transaction.status === 'VOIDED' && (
                              <Badge variant="destructive" className="text-xs">
                                DIBATALKAN
                              </Badge>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalTransactions > limit && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 font-medium">
                  Menampilkan <span className="text-primary-600 font-bold">{((currentPage - 1) * limit) + 1} - {Math.min(currentPage * limit, totalTransactions)}</span> dari <span className="text-primary-600 font-bold">{totalTransactions}</span>
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="hover:bg-primary-50 hover:border-primary-500 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={16} className="mr-1" />
                    Sebelumnya
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={!hasMore}
                    className="hover:bg-primary-50 hover:border-primary-500 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Selanjutnya
                    <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        </motion.div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="max-w-2xl w-full"
          >
            <Card className="shadow-strong border-gray-200 bg-white max-h-[90vh] overflow-y-auto">
              <CardHeader className="bg-gradient-to-r from-primary-500 to-primary-600 text-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Receipt size={24} />
                    </div>
                    <div>
                      <CardTitle className="text-white text-xl">Detail Transaksi</CardTitle>
                      <p className="text-sm text-primary-100 mt-1">{selectedTransaction.transactionCode}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDetailModal(false)}
                    className="hover:bg-white/20 text-white"
                  >
                    <X size={20} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
              {/* Transaction Info */}
              <div className="bg-gradient-to-r from-primary-50 to-orange-50 rounded-xl p-5 border border-primary-100">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar size={18} className="text-primary-500" />
                  Informasi Transaksi
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-3 shadow-soft">
                    <p className="text-xs text-gray-500 mb-1">Tanggal</p>
                    <p className="font-semibold text-gray-900">{formatDate(selectedTransaction.createdAt)}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-soft">
                    <p className="text-xs text-gray-500 mb-1">Metode Pembayaran</p>
                    <Badge className={`${paymentMethodColors[selectedTransaction.paymentMethod]} border-0 mt-1`}>
                      {paymentMethodLabels[selectedTransaction.paymentMethod]}
                    </Badge>
                  </div>
                  <div className="bg-white rounded-lg p-3 shadow-soft">
                    <p className="text-xs text-gray-500 mb-1">Kasir</p>
                    <p className="font-semibold text-gray-900">{selectedTransaction.cashier.name}</p>
                  </div>
                  {selectedTransaction.customerName && (
                    <div className="bg-white rounded-lg p-3 shadow-soft">
                      <p className="text-xs text-gray-500 mb-1">Pelanggan</p>
                      <p className="font-semibold text-gray-900">{selectedTransaction.customerName}</p>
                    </div>
                  )}
                  {selectedTransaction.notes && (
                    <div className="bg-white rounded-lg p-3 shadow-soft col-span-2">
                      <p className="text-xs text-gray-500 mb-1">Catatan</p>
                      <p className="font-semibold text-gray-900">{selectedTransaction.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Receipt size={18} className="text-primary-500" />
                  Item Pesanan
                </h3>
                <div className="space-y-2">
                  {selectedTransaction.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl border border-gray-200 hover:shadow-soft transition-all"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.menuItem.name}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">{item.quantity}</span> x Rp {item.unitPrice.toLocaleString('id-ID')}
                        </p>
                      </div>
                      <p className="font-bold text-lg bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
                        Rp {item.subtotal.toLocaleString('id-ID')}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl p-5 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Wallet size={18} className="text-primary-500" />
                  Ringkasan Pembayaran
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">Rp {selectedTransaction.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  {selectedTransaction.discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Diskon</span>
                      <span className="font-medium text-red-600">-Rp {selectedTransaction.discountAmount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  {selectedTransaction.taxAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Pajak</span>
                      <span className="font-medium text-gray-900">Rp {selectedTransaction.taxAmount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-3 mt-3">
                    <span className="text-gray-900">Total</span>
                    <span className="text-2xl bg-gradient-to-r from-success-600 to-success-500 bg-clip-text text-transparent">
                      Rp {selectedTransaction.totalAmount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  {selectedTransaction.paymentMethod === 'CASH' && (
                    <>
                      <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                        <span className="text-gray-600">Bayar</span>
                        <span className="font-medium text-gray-900">Rp {selectedTransaction.paymentAmount.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-gray-600">Kembalian</span>
                        <span className="text-primary-600">Rp {selectedTransaction.changeAmount.toLocaleString('id-ID')}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </div>
      )}

      {/* Void Transaction Modal */}
      <VoidTransactionModal
        isOpen={showVoidModal}
        onClose={() => {
          setShowVoidModal(false);
          setTransactionToVoid(null);
        }}
        transaction={transactionToVoid}
        onSuccess={() => {
          fetchTransactions();
        }}
      />
    </div>
  );
}
