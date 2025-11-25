import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/categories
 * Get all categories for the authenticated user's outlet
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json(
        { error: 'No outlet found for user' },
        { status: 404 }
      );
    }

    // Get categories
    const categories = await prisma.category.findMany({
      where: {
        outletId: user.outletId,
        active: true,
      },
      orderBy: {
        orderIndex: 'asc',
      },
      select: {
        id: true,
        name: true,
        icon: true,
        orderIndex: true,
        active: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/categories
 * Create a new category
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { outletId: true },
    });

    if (!user?.outletId) {
      return NextResponse.json(
        { error: 'No outlet found for user' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, icon } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    // Get max orderIndex
    const lastCategory = await prisma.category.findFirst({
      where: { outletId: user.outletId },
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true },
    });

    const orderIndex = (lastCategory?.orderIndex || 0) + 1;

    // Create category
    const category = await prisma.category.create({
      data: {
        outletId: user.outletId,
        name,
        icon: icon || '📦',
        orderIndex,
        active: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('Create category error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
