import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const menuItemSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  price: z.number().positive(),
  costPrice: z.number().positive().optional(),
  stockQuantity: z.number().min(0).default(0),
  stockUnit: z.string().default('pcs'),
  minStockThreshold: z.number().min(0).optional(),
  imageUrl: z.string().optional(),
  active: z.boolean().default(true),
});

// GET - Fetch all menu items for user's outlet
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json({ error: 'No outlet found' }, { status: 404 });
    }

    // Get query params
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const active = searchParams.get('active');

    // Build where clause
    const where: any = {
      outletId: user.outletId,
      deleted: false,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (active !== null) {
      where.active = active === 'true';
    }

    // Fetch menu items
    const menuItems = await prisma.menuItem.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
      orderBy: [{ category: { orderIndex: 'asc' } }, { name: 'asc' }],
    });

    return NextResponse.json({
      success: true,
      data: menuItems,
      count: menuItems.length,
    });
  } catch (error) {
    console.error('Get menu items error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    );
  }
}

// POST - Create new menu item
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json({ error: 'No outlet found' }, { status: 404 });
    }

    // Validate request body
    const body = await request.json();
    const validatedData = menuItemSchema.safeParse(body);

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

    // Verify category belongs to user's outlet
    const category = await prisma.category.findFirst({
      where: {
        id: data.categoryId,
        outletId: user.outletId,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found or does not belong to your outlet' },
        { status: 404 }
      );
    }

    // Create menu item
    const menuItem = await prisma.menuItem.create({
      data: {
        outletId: user.outletId,
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        price: data.price,
        costPrice: data.costPrice,
        stockQuantity: data.stockQuantity,
        stockUnit: data.stockUnit,
        minStockThreshold: data.minStockThreshold,
        imageUrl: data.imageUrl,
        active: data.active,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
      },
    });

    // Create stock movement record for initial stock
    if (data.stockQuantity > 0) {
      await prisma.stockMovement.create({
        data: {
          outletId: user.outletId,
          menuItemId: menuItem.id,
          movementType: 'IN',
          quantity: data.stockQuantity,
          stockBefore: 0,
          stockAfter: data.stockQuantity,
          unitCost: data.costPrice,
          reason: 'Initial stock',
          performedBy: session.user.id,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Menu item created successfully',
        data: menuItem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create menu item error:', error);
    return NextResponse.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    );
  }
}
