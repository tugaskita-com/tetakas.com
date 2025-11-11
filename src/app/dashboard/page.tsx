import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { DashboardHeader } from '@/components/layout/DashboardHeader';

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect('/');
  }

  // Check if user has an outlet
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { outlet: true },
  });

  // If user doesn't have an outlet, redirect to setup
  if (!user?.outletId || !user?.outlet) {
    redirect('/setup/warung');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <DashboardHeader outletName={user.outlet.name} />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Welcome Card */}
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>Selamat Datang, {session.user.name}!</CardTitle>
              <CardDescription>
                Anda berhasil login ke sistem Tetakas.com
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> {session.user.email}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Role:</strong> {session.user.role}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Warung:</strong> {user.outlet.name}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Transaksi Hari Ini</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">0</p>
              <p className="text-sm text-gray-600">Belum ada transaksi</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Produk</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">0</p>
              <p className="text-sm text-gray-600">Belum ada produk</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">0</p>
              <p className="text-sm text-gray-600">Belum ada kategori</p>
            </CardContent>
          </Card>

          {/* Coming Soon */}
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>Fitur Segera Hadir</CardTitle>
              <CardDescription>
                Dashboard lengkap sedang dalam pengembangan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-600">
                <li>POS (Point of Sale) - Kasir</li>
                <li>Manajemen Produk & Kategori</li>
                <li>Inventory & Stock Tracking</li>
                <li>Laporan Penjualan</li>
                <li>Manajemen Karyawan</li>
                <li>Sync Offline ke Online</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
