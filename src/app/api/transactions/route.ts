import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const transactionItemSchema = z.object({
  menuItemId: z.string().uuid(),
  itemName: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  subtotal: z.number().positive(),
  notes: z.string().optional(),
});

const createTransactionSchema = z.object({
  items: z.array(transactionItemSchema).min(1),
  subtotal: z.number().positive(),
  discountAmount: z.number().min(0).default(0),
  taxAmount: z.number().min(0).default(0),
  totalAmount: z.number().positive(),
  paymentMethod: z.enum(['CASH', 'QRIS', 'DEBIT_CARD', 'CREDIT_CARD', 'E_WALLET', 'BANK_TRANSFER']),
  paymentAmount: z.number().positive(),
  changeAmount: z.number().min(0).default(0),
  customerName: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

// Generate transaction code format: TRX-YYYYMMDD-XXXXX
async function generateTransactionCode(outletId: string): Promise<string> {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

  // Get count of transactions today for this outlet
  const todayStart = new Date(today.setHours(0, 0, 0, 0));
  const todayEnd = new Date(today.setHours(23, 59, 59, 999));

  const count = await prisma.transaction.count({
    where: {
      outletId,
      createdAt: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  });

  const sequence = String(count + 1).padStart(5, '0');
  return `TRX-${dateStr}-${sequence}`;
}

// GET - Fetch all transactions for user's outlet
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json({ error: 'No outlet found' }, { status: 404 });
    }

    // Get query params
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const paymentMethod = searchParams.get('paymentMethod');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build where clause
    const where: any = {
      outletId: user.outletId,
    };

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    // Fetch transactions
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          items: {
            include: {
              menuItem: {
                select: {
                  id: true,
                  name: true,
                  imageUrl: true,
                },
              },
            },
          },
          cashier: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.transaction.count({ where }),
    ]);

    // Convert BigInt to string for JSON serialization
    const serializedTransactions = JSON.parse(
      JSON.stringify(transactions, (_, value) =>
        typeof value === 'bigint' ? value.toString() : value
      )
    );

    return NextResponse.json({
      success: true,
      data: serializedTransactions,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// POST - Create new transaction
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json({ error: 'No outlet found' }, { status: 404 });
    }

    const outletId = user.outletId;

    // Validate request body
    const body = await request.json();
    const validatedData = createTransactionSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validatedData.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validatedData.data;

    // Generate transaction code
    const transactionCode = await generateTransactionCode(outletId);

    // Create transaction with items and update stock in a transaction
    const transaction = await prisma.$transaction(async (tx) => {
      // Verify all menu items exist and have sufficient stock
      for (const item of data.items) {
        const menuItem = await tx.menuItem.findFirst({
          where: {
            id: item.menuItemId,
            outletId,
            deleted: false,
          },
        });

        if (!menuItem) {
          throw new Error(`Menu item ${item.menuItemId} not found`);
        }

        if (Number(menuItem.stockQuantity) < item.quantity) {
          throw new Error(`Insufficient stock for ${menuItem.name}. Available: ${menuItem.stockQuantity}, Required: ${item.quantity}`);
        }
      }

      // Create transaction
      const newTransaction = await tx.transaction.create({
        data: {
          outletId,
          transactionCode,
          transactionDate: new Date(),
          subtotal: data.subtotal,
          discountAmount: data.discountAmount,
          taxAmount: data.taxAmount,
          totalAmount: data.totalAmount,
          paymentMethod: data.paymentMethod,
          paymentAmount: data.paymentAmount,
          changeAmount: data.changeAmount,
          customerName: data.customerName,
          notes: data.notes,
          cashierId: session.user.id,
          items: {
            create: data.items.map(item => ({
              menuItemId: item.menuItemId,
              itemName: item.itemName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              notes: item.notes,
            })),
          },
        },
        include: {
          items: {
            include: {
              menuItem: {
                select: {
                  id: true,
                  name: true,
                  imageUrl: true,
                  category: {
                    select: {
                      name: true,
                      icon: true,
                    },
                  },
                },
              },
            },
          },
          cashier: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Update stock and create stock movements for each item
      for (const item of data.items) {
        const menuItem = await tx.menuItem.findUnique({
          where: { id: item.menuItemId },
          select: { stockQuantity: true, costPrice: true },
        });

        if (!menuItem) continue;

        const stockBefore = Number(menuItem.stockQuantity);
        const stockAfter = stockBefore - item.quantity;

        // Update menu item stock
        await tx.menuItem.update({
          where: { id: item.menuItemId },
          data: { stockQuantity: stockAfter },
        });

        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            outletId,
            menuItemId: item.menuItemId,
            movementType: 'SALE',
            quantity: item.quantity,
            stockBefore,
            stockAfter,
            unitCost: menuItem.costPrice,
            referenceType: 'TRANSACTION',
            referenceId: newTransaction.id,
            reason: `Sale - ${transactionCode}`,
            performedBy: session.user.id,
          },
        });
      }

      return newTransaction;
    });

    // Convert BigInt to string for JSON serialization
    const serializedTransaction = JSON.parse(
      JSON.stringify(transaction, (_, value) =>
        typeof value === 'bigint' ? value.toString() : value
      )
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Transaction created successfully',
        data: serializedTransaction,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create transaction error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    // Handle specific errors
    if (error.message?.includes('not found')) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    if (error.message?.includes('Insufficient stock')) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create transaction', details: error.message },
      { status: 500 }
    );
  }
}
