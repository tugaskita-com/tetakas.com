import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { shiftId, closingBalance, actualBalance, notes } = body;

    // Validation
    if (!shiftId) {
      return NextResponse.json(
        { error: 'Shift ID is required' },
        { status: 400 }
      );
    }

    if (actualBalance === undefined || actualBalance === null) {
      return NextResponse.json(
        { error: 'Actual balance is required' },
        { status: 400 }
      );
    }

    // Find shift in sync queue
    const shiftRecord = await db.syncQueue
      .where('entityId')
      .equals(shiftId)
      .first();

    if (!shiftRecord) {
      return NextResponse.json(
        { error: 'Shift not found' },
        { status: 404 }
      );
    }

    const shift = shiftRecord.payload as any;

    // Calculate shift summary
    const endTime = new Date();
    const startTime = new Date(shift.startTime);
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000 / 60); // minutes

    const cashDifference = actualBalance - closingBalance;

    // Get transactions during shift
    const shiftTransactions = await db.transactions
      .where('cashierId')
      .equals(shift.userId)
      .and((tx) => {
        const txDate = new Date(tx.transactionDate);
        return (
          txDate >= startTime &&
          txDate <= endTime &&
          tx.status === 'COMPLETED' &&
          tx.paymentMethod === 'CASH'
        );
      })
      .toArray();

    const totalSales = shiftTransactions.reduce(
      (sum, tx) => sum + tx.totalAmount,
      0
    );
    const transactionCount = shiftTransactions.length;

    // Update shift
    const updatedShift = {
      ...shift,
      endTime: endTime.toISOString(),
      duration,
      closingBalance,
      actualBalance,
      cashDifference,
      totalSales,
      transactionCount,
      notes: notes || null,
      status: 'ENDED' as const,
      updatedAt: new Date().toISOString(),
    };

    // Update in Dexie
    await db.syncQueue.update(shiftRecord.id!, {
      payload: updatedShift,
      action: 'UPDATE',
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      summary: {
        shiftId,
        duration,
        totalSales,
        transactionCount,
        openingBalance: shift.openingBalance,
        closingBalance,
        actualBalance,
        cashDifference,
      },
    });
  } catch (error) {
    console.error('Error ending shift:', error);
    return NextResponse.json(
      { error: 'Failed to end shift' },
      { status: 500 }
    );
  }
}
