import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

interface RouteContext {
  params: {
    id: string;
  };
}

/**
 * PUT /api/categories/[id]
 * Update a category
 */
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { name, icon, active } = body;

    // Verify category belongs to user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json(
        { error: 'No outlet found' },
        { status: 404 }
      );
    }

    const existingCategory = await prisma.category.findFirst({
      where: {
        id,
        outletId: user.outletId,
      },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Update category
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(icon && { icon }),
        ...(typeof active === 'boolean' && { active }),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('Update category error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/categories/[id]
 * Delete a category (soft delete by setting active = false)
 */
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;

    // Verify category belongs to user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json(
        { error: 'No outlet found' },
        { status: 404 }
      );
    }

    const existingCategory = await prisma.category.findFirst({
      where: {
        id,
        outletId: user.outletId,
      },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check if category has menu items
    const menuItemsCount = await prisma.menuItem.count({
      where: {
        categoryId: id,
        deleted: false,
      },
    });

    if (menuItemsCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete category with ${menuItemsCount} menu items. Please reassign or delete the menu items first.` },
        { status: 400 }
      );
    }

    // Soft delete by setting active = false
    await prisma.category.update({
      where: { id },
      data: {
        active: false,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('Delete category error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
