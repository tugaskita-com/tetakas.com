import { db } from '../client';
import { getOfflineTransactions, markTransactionSynced } from './transactions';

interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors: Array<{ transactionId: number; error: string }>;
}

/**
 * Sync all offline transactions to server
 */
export async function syncOfflineTransactions(): Promise<SyncResult> {
  const result: SyncResult = {
    success: true,
    synced: 0,
    failed: 0,
    errors: [],
  };

  try {
    // Get all unsynced transactions
    const transactions = await getOfflineTransactions();

    if (transactions.length === 0) {
      return result;
    }

    console.log(`[Sync] Found ${transactions.length} offline transactions to sync`);

    // Sync each transaction
    for (const transaction of transactions) {
      try {
        // Get transaction items
        const items = await db.transactionItems
          .where('transactionId')
          .equals(transaction.id)
          .toArray();

        // Prepare data for API
        const transactionData = {
          items: items.map((item: any) => ({
            menuItemId: item.menuItemId,
            itemName: item.itemName || '',
            quantity: item.quantity,
            unitPrice: item.unitPrice || item.price || 0,
            subtotal: item.subtotal,
          })),
          subtotal: transaction.subtotal,
          discountAmount: (transaction as any).discountAmount || (transaction as any).discount || 0,
          taxAmount: (transaction as any).taxAmount || (transaction as any).tax || 0,
          totalAmount: (transaction as any).totalAmount || (transaction as any).total || 0,
          paymentMethod: transaction.paymentMethod,
          paymentAmount: (transaction as any).paymentAmount || (transaction as any).amountPaid || 0,
          changeAmount: transaction.changeAmount,
          notes: transaction.notes,
        };

        // Send to API
        const response = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transactionData),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to sync transaction');
        }

        const data = await response.json();

        // Mark as synced
        await markTransactionSynced(transaction.id);

        // Update with server-generated ID and data
        if (data.data) {
          await db.transactions.update(transaction.id, {
            transactionCode: data.data.transactionCode,
            createdAt: new Date(data.data.createdAt),
            updatedAt: new Date(data.data.updatedAt),
          });
        }

        result.synced++;
        console.log(`[Sync] Successfully synced transaction ${transaction.transactionCode}`);
      } catch (error: any) {
        result.failed++;
        result.errors.push({
          transactionId: transaction.id,
          error: error.message,
        });
        console.error(`[Sync] Failed to sync transaction ${transaction.transactionCode}:`, error);
      }
    }

    result.success = result.failed === 0;
  } catch (error: any) {
    console.error('[Sync] Transaction sync failed:', error);
    result.success = false;
    result.errors.push({
      transactionId: -1, // -1 indicates global error, not specific to a transaction
      error: error.message,
    });
  }

  return result;
}

/**
 * Auto-sync transactions when online
 */
export function enableAutoSync(intervalMs: number = 60000): () => void {
  let intervalId: NodeJS.Timeout | null = null;
  let isOnline = typeof window !== 'undefined' ? navigator.onLine : true;

  const performSync = async () => {
    if (!isOnline) {
      console.log('[AutoSync] Offline, skipping sync');
      return;
    }

    const result = await syncOfflineTransactions();

    if (result.synced > 0) {
      console.log(`[AutoSync] Synced ${result.synced} transactions`);
    }

    if (result.failed > 0) {
      console.warn(`[AutoSync] Failed to sync ${result.failed} transactions:`, result.errors);
    }
  };

  // Listen for online/offline events
  const handleOnline = () => {
    console.log('[AutoSync] Connection restored, syncing...');
    isOnline = true;
    performSync();
  };

  const handleOffline = () => {
    console.log('[AutoSync] Connection lost');
    isOnline = false;
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  // Start periodic sync
  intervalId = setInterval(performSync, intervalMs);

  // Perform initial sync
  performSync();

  // Return cleanup function
  return () => {
    if (intervalId) {
      clearInterval(intervalId);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
  };
}

/**
 * Sync single transaction by ID
 */
export async function syncSingleTransaction(transactionId: number): Promise<boolean> {
  try {
    const transaction = await db.transactions.get(transactionId);

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.synced) {
      console.log('[Sync] Transaction already synced');
      return true;
    }

    const items = await db.transactionItems
      .where('transactionId')
      .equals(transactionId)
      .toArray();

    const transactionData = {
      items: items.map(item => ({
        menuItemId: item.menuItemId,
        itemName: item.itemName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      subtotal: transaction.subtotal,
      discountAmount: transaction.discountAmount,
      taxAmount: transaction.taxAmount,
      totalAmount: transaction.totalAmount,
      paymentMethod: transaction.paymentMethod,
      paymentAmount: transaction.paymentAmount,
      changeAmount: transaction.changeAmount,
      notes: transaction.notes,
    };

    const response = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transactionData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to sync transaction');
    }

    await markTransactionSynced(transactionId);
    return true;
  } catch (error: any) {
    console.error('[Sync] Failed to sync transaction:', error);
    return false;
  }
}

/**
 * Get sync status
 */
export async function getSyncStatus(): Promise<{
  totalOffline: number;
  oldestOfflineDate: Date | null;
  isOnline: boolean;
}> {
  const transactions = await getOfflineTransactions();

  const oldestOfflineDate = transactions.length > 0
    ? transactions.reduce((oldest, t) => {
        return t.createdAt < oldest ? t.createdAt : oldest;
      }, transactions[0].createdAt)
    : null;

  return {
    totalOffline: transactions.length,
    oldestOfflineDate,
    isOnline: typeof window !== 'undefined' ? navigator.onLine : true,
  };
}
