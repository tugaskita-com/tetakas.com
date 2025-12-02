import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, voidReason, voidBy, userRole } = body;

    // Validation
    if (!transactionId || !voidReason || !voidBy) {
      return NextResponse.json(
        { error: 'Transaction ID, reason, and user are required' },
        { status: 400 }
      );
    }

    // Get transaction
    const transaction = await db.transactions.get(transactionId);

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    // Check if already voided
    if (transaction.status === 'VOIDED') {
      return NextResponse.json(
        { error: 'Transaction already voided' },
        { status: 400 }
      );
    }

    // Check time limit (24 hours for cashier, no limit for owner)
    const transactionAge =
      Date.now() - new Date(transaction.transactionDate).getTime();
    const hoursSince = transactionAge / 1000 / 60 / 60;

    if (userRole === 'CASHIER' && hoursSince > 24) {
      return NextResponse.json(
        {
          error:
            'Transaksi lebih dari 24 jam. Hubungi owner untuk void transaksi ini.',
        },
        { status: 403 }
      );
    }

    // Get transaction items
    const items = await db.transactionItems
      .where('transactionId')
      .equals(transactionId)
      .toArray();

    // Return stock for each item using atomic transaction
    await db.transaction('rw', [db.menuItems, db.stockMovements, db.transactions, db.transactionItems, db.syncQueue], async () => {
      for (const item of items) {
        const menuItem = await db.menuItems.get(item.menuItemId);

        if (menuItem) {
          const newStock = menuItem.stockQuantity + item.quantity;

          // Update menu item stock
          await db.menuItems.update(item.menuItemId, {
            stockQuantity: newStock,
            updatedAt: new Date(),
          });

          // Log stock movement
          await db.stockMovements.add({
            outletId: transaction.outletId,
            menuItemId: item.menuItemId,
            movementType: 'RETURN',
            quantity: item.quantity,
            stockBefore: menuItem.stockQuantity,
            stockAfter: newStock,
            unitCost: menuItem.costPrice || null,
            referenceType: 'transaction_void',
            referenceId: transaction.id,
            reason: `Void: ${voidReason}`,
            notes: `Transaction ${transaction.transactionCode} voided`,
            performedBy: voidBy,
            synced: false,
            syncedAt: null,
            createdAt: new Date(),
          });
        }
      }

      // Update transaction status
      await db.transactions.update(transactionId, {
        status: 'VOIDED',
        voidReason,
        voidBy,
        voidAt: new Date(),
        updatedAt: new Date(),
      });

      // Add to sync queue
      await db.syncQueue.add({
        outletId: transaction.outletId,
        entityType: 'transaction',
        entityId: transaction.transactionCode,
        action: 'UPDATE',
        payload: {
          id: transactionId,
          transactionCode: transaction.transactionCode,
          status: 'VOIDED',
          voidReason,
          voidBy,
          voidAt: new Date().toISOString(),
        },
        retryCount: 0,
        maxRetries: 5,
        synced: false,
        syncedAt: null,
        lastError: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    return NextResponse.json({
      success: true,
      message: 'Transaction voided successfully',
      stockReturned: items.length,
    });
  } catch (error) {
    console.error('Error voiding transaction:', error);
    return NextResponse.json(
      { error: 'Failed to void transaction' },
      { status: 500 }
    );
  }
}
