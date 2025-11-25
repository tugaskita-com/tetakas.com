import { PrismaClient, PaymentMethod } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'Makanan Berat', icon: '🍛', orderIndex: 1 },
  { name: 'Makanan Ringan', icon: '🍪', orderIndex: 2 },
  { name: 'Minuman Panas', icon: '☕', orderIndex: 3 },
  { name: 'Minuman Dingin', icon: '🥤', orderIndex: 4 },
  { name: 'Lauk Pauk', icon: '🍗', orderIndex: 5 },
  { name: 'Sayuran', icon: '🥗', orderIndex: 6 },
  { name: 'Sambal & Pelengkap', icon: '🌶️', orderIndex: 7 },
  { name: 'Lain-lain', icon: '📦', orderIndex: 8 },
];

/**
 * Seed default categories for outlets that don't have any categories
 */
async function seedDefaultCategories() {
  console.log('🌱 Seeding default categories...');

  // Get all outlets that don't have categories yet
  const outlets = await prisma.outlet.findMany({
    where: {
      categories: {
        none: {},
      },
    },
  });

  if (outlets.length === 0) {
    console.log('✅ All outlets already have categories. Skipping...');
    return;
  }

  console.log(`📦 Found ${outlets.length} outlet(s) without categories`);

  for (const outlet of outlets) {
    console.log(`   📁 Creating categories for outlet: ${outlet.name} (${outlet.id})`);

    for (const category of DEFAULT_CATEGORIES) {
      await prisma.category.create({
        data: {
          outletId: outlet.id,
          name: category.name,
          icon: category.icon,
          orderIndex: category.orderIndex,
          active: true,
        },
      });
    }

    console.log(`   ✅ Created ${DEFAULT_CATEGORIES.length} categories for ${outlet.name}`);
  }

  console.log('✅ Default categories seeding complete!');
}

/**
 * Seed dummy transactions for testing pagination and filters
 */
async function seedTransactions(count: number = 50) {
  console.log(`🌱 Seeding ${count} dummy transactions...`);

  // Get outlet with most menu items
  const outlets = await prisma.outlet.findMany({
    include: {
      menuItems: {
        where: { deleted: false },
      },
    },
  });

  const outletWithItems = outlets
    .filter(o => o.menuItems.length > 0)
    .sort((a, b) => b.menuItems.length - a.menuItems.length)[0];

  if (!outletWithItems) {
    console.log('❌ No outlet with menu items found. Please add menu items first.');
    return;
  }

  // Get user from this outlet
  const user = await prisma.user.findFirst({
    where: { outletId: outletWithItems.id },
  });

  if (!user) {
    console.log('❌ No user found for this outlet.');
    return;
  }

  console.log(`👤 Using user: ${user.name} (${user.email})`);
  console.log(`🏪 Outlet: ${outletWithItems.name} with ${outletWithItems.menuItems.length} menu items`);

  const menuItems = outletWithItems.menuItems;

  const paymentMethods = ['CASH', 'QRIS', 'DEBIT_CARD', 'E_WALLET'];
  const customerNames = ['Ahmad', 'Budi', 'Citra', 'Dewi', 'Eko', null, null]; // Some null for variety

  console.log(`📦 Creating ${count} transactions...`);

  for (let i = 0; i < count; i++) {
    // Random date within last 30 days
    const daysAgo = Math.floor(Math.random() * 30);
    const transactionDate = new Date();
    transactionDate.setDate(transactionDate.getDate() - daysAgo);

    // Random 1-4 items per transaction
    const itemCount = Math.floor(Math.random() * 4) + 1;
    const selectedItems = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const menuItem = menuItems[Math.floor(Math.random() * menuItems.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      const itemSubtotal = Number(menuItem.price) * quantity;

      selectedItems.push({
        menuItemId: menuItem.id,
        itemName: menuItem.name,
        quantity,
        unitPrice: Number(menuItem.price),
        subtotal: itemSubtotal,
      });

      subtotal += itemSubtotal;
    }

    const discountAmount = Math.random() > 0.7 ? Math.floor(subtotal * 0.1) : 0;
    const taxAmount = 0; // No tax for simplicity
    const totalAmount = subtotal - discountAmount + taxAmount;
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)] as PaymentMethod;
    const customerName = customerNames[Math.floor(Math.random() * customerNames.length)];

    // Generate unique transaction code
    const dateStr = transactionDate.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    const transactionCode = `TRX-${dateStr}-${randomSuffix}-${i}`;

    await prisma.transaction.create({
      data: {
        outletId: user.outletId!,
        transactionCode,
        transactionDate,
        subtotal,
        discountAmount,
        taxAmount,
        totalAmount,
        paymentMethod,
        paymentAmount: paymentMethod === 'CASH' ? totalAmount + Math.floor(Math.random() * 50000) : totalAmount,
        changeAmount: paymentMethod === 'CASH' ? Math.floor(Math.random() * 50000) : 0,
        customerName,
        notes: Math.random() > 0.8 ? 'Pesanan dummy untuk testing' : null,
        cashierId: user.id,
        items: {
          create: selectedItems,
        },
      },
    });

    if ((i + 1) % 10 === 0) {
      console.log(`   ✅ Created ${i + 1}/${count} transactions`);
    }
  }

  console.log('✅ Transaction seeding complete!');
}

/**
 * Main seed function
 */
async function main() {
  console.log('🚀 Starting database seeding...\n');

  try {
    await seedDefaultCategories();

    // Seed 100 transactions for testing
    await seedTransactions(100);

    console.log('\n🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('💥 Fatal error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
