import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, userName, openingBalance, outletId } = body;

    // Validation
    if (!userId || !userName) {
      return NextResponse.json(
        { error: 'User ID and name are required' },
        { status: 400 }
      );
    }

    // Check if user already has active shift
    const existingShift = await db.syncQueue
      .where('entityType')
      .equals('user')
      .and((item) => {
        const payload = item.payload as any;
        return payload.userId === userId && payload.status === 'ACTIVE' && payload.shiftType === 'shift';
      })
      .first();

    if (existingShift) {
      return NextResponse.json(
        { error: 'Anda sudah memiliki shift aktif' },
        { status: 400 }
      );
    }

    // Create shift record
    const shiftId = uuidv4();
    const shift = {
      id: shiftId,
      userId,
      userName,
      startTime: new Date().toISOString(),
      openingBalance: openingBalance || 0,
      status: 'ACTIVE' as const,
      shiftType: 'shift', // marker to identify this as a shift record
      createdAt: new Date().toISOString(),
    };

    // Save to Dexie syncQueue using 'user' entityType (shifts are user-related)
    await db.syncQueue.add({
      outletId: outletId || 'temp-outlet-id',
      entityType: 'user',
      entityId: shiftId,
      action: 'CREATE',
      payload: shift as any,
      retryCount: 0,
      maxRetries: 5,
      synced: false,
      syncedAt: null,
      lastError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      shift,
    });
  } catch (error) {
    console.error('Error starting shift:', error);
    return NextResponse.json(
      { error: 'Failed to start shift' },
      { status: 500 }
    );
  }
}
