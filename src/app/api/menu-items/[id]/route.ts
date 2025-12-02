import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateMenuItemSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  price: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
  stockQuantity: z.number().min(0).optional(),
  stockUnit: z.string().optional(),
  minStockThreshold: z.number().min(0).optional(),
  imageUrl: z.string().optional(),
  active: z.boolean().optional(),
});

// GET - Fetch single menu item
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const menuItem = await prisma.menuItem.findFirst({
      where: {
        id: params.id,
        outletId: user.outletId,
        deleted: false,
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

    if (!menuItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: menuItem,
    });
  } catch (error) {
    console.error('Get menu item error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch menu item' },
      { status: 500 }
    );
  }
}

// PUT - Update menu item
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if menu item exists and belongs to user's outlet
    const existingItem = await prisma.menuItem.findFirst({
      where: {
        id: params.id,
        outletId: user.outletId,
        deleted: false,
      },
    });

    if (!existingItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
    }

    // Validate request body
    const body = await request.json();
    const validatedData = updateMenuItemSchema.safeParse(body);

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

    // If category is being changed, verify it belongs to outlet
    if (data.categoryId) {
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
    }

    // Handle stock quantity change
    if (data.stockQuantity !== undefined && data.stockQuantity !== Number(existingItem.stockQuantity)) {
      const stockDiff = data.stockQuantity - Number(existingItem.stockQuantity);

      await prisma.stockMovement.create({
        data: {
          outletId: user.outletId,
          menuItemId: existingItem.id,
          movementType: stockDiff > 0 ? 'IN' : 'ADJUSTMENT',
          quantity: Math.abs(stockDiff),
          stockBefore: Number(existingItem.stockQuantity),
          stockAfter: data.stockQuantity,
          unitCost: data.costPrice || existingItem.costPrice,
          reason: 'Manual adjustment',
          performedBy: session.user.id,
        },
      });
    }

    // Update menu item
    const updatedItem = await prisma.menuItem.update({
      where: { id: params.id },
      data: {
        ...data,
        updatedAt: new Date(),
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

    return NextResponse.json({
      success: true,
      message: 'Menu item updated successfully',
      data: updatedItem,
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    return NextResponse.json(
      { error: 'Failed to update menu item' },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete menu item
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check if menu item exists
    const menuItem = await prisma.menuItem.findFirst({
      where: {
        id: params.id,
        outletId: user.outletId,
        deleted: false,
      },
    });

    if (!menuItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
    }

    // Soft delete
    await prisma.menuItem.update({
      where: { id: params.id },
      data: {
        deleted: true,
        deletedAt: new Date(),
        active: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Menu item deleted successfully',
    });
  } catch (error) {
    console.error('Delete menu item error:', error);
    return NextResponse.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    );
  }
}
