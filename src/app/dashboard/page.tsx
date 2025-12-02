import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { DashboardContent } from '@/components/dashboard/DashboardContent';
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

  // Get categories count
  const categoriesCount = user?.outletId ? await prisma.category.count({
    where: { outletId: user.outletId },
  }) : 0;

  // Get today's transactions
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todayTransactions = user?.outletId ? await prisma.transaction.count({
    where: {
      outletId: user.outletId,
      createdAt: {
        gte: today,
        lte: todayEnd,
      },
    },
  }) : 0;

  const todayRevenue = user?.outletId ? await prisma.transaction.aggregate({
    where: {
      outletId: user.outletId,
      createdAt: {
        gte: today,
        lte: todayEnd,
      },
    },
    _sum: {
      totalAmount: true,
    },
  }) : null;

  // Get total products
  const totalProducts = user?.outletId ? await prisma.menuItem.count({
    where: {
      outletId: user.outletId,
      deleted: false,
    },
  }) : 0;

  // If user doesn't have an outlet, redirect to setup wizard
  if (!user?.outletId || !user?.outlet) {
    redirect('/onboarding/setup-outlet');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <DashboardHeader outletName={user.outlet.name} />

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8">
        <DashboardContent
          userName={session.user.name || ''}
          userEmail={session.user.email || ''}
          userRole={session.user.role}
          outletName={user.outlet.name}
          todayTransactions={todayTransactions}
          todayRevenue={Number(todayRevenue?._sum.totalAmount || 0)}
          totalProducts={totalProducts}
          categoriesCount={categoriesCount}
        />
      </main>
    </div>
  );
}
