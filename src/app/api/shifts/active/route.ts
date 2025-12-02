import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Find active shift
    const shiftRecord = await db.syncQueue
      .where('entityType')
      .equals('user')
      .and((item) => {
        const payload = item.payload as any;
        return payload.userId === userId && payload.status === 'ACTIVE' && payload.shiftType === 'shift';
      })
      .first();

    if (!shiftRecord) {
      return NextResponse.json({
        hasActiveShift: false,
        shift: null,
      });
    }

    return NextResponse.json({
      hasActiveShift: true,
      shift: shiftRecord.payload,
    });
  } catch (error) {
    console.error('Error checking active shift:', error);
    return NextResponse.json(
      { error: 'Failed to check shift status' },
      { status: 500 }
    );
  }
}
