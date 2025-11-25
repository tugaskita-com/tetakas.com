import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET - Get current user's outlet
export async function GET() {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user with outlet
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        outlet: true,
      },
    });

    if (!user?.outlet) {
      return NextResponse.json({ error: 'No outlet found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: user.outlet,
    });
  } catch (error) {
    console.error('Get outlet error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch outlet' },
      { status: 500 }
    );
  }
}
