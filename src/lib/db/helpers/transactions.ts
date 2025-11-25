import { db } from '../client';
import { addToSyncQueue } from '../sync';
import { Transaction, TransactionItem } from '../schema';

interface CreateTransactionData {
  outletId: string;
  transactionCode: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: 'CASH' | 'QRIS' | 'DEBIT_CARD' | 'CREDIT_CARD' | 'E_WALLET' | 'BANK_TRANSFER';
  paymentAmount: number;
  changeAmount: number;
  notes?: string;
  performedById: string;
  items: Array<{
    menuItemId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
}

interface CreateTransactionResult {
  transaction: Transaction;
  items: TransactionItem[];
}

/**
 * Create transaction in offline storage
 * This will be synced to server when online
 */
export async function createOfflineTransaction(
  data: CreateTransactionData
): Promise<CreateTransactionResult> {
  const now = new Date();

  // Create transaction record (id will be auto-incremented by IndexedDB)
  const transactionData: Omit<Transaction, 'id'> = {
    outletId: data.outletId,
    transactionCode: data.transactionCode,
    transactionDate: now,
    subtotal: data.subtotal,
    discountAmount: data.discountAmount,
    taxAmount: data.taxAmount,
    totalAmount: data.totalAmount,
    paymentMethod: data.paymentMethod,
    paymentAmount: data.paymentAmount,
    changeAmount: data.changeAmount,
    status: 'COMPLETED',
    voidReason: null,
    voidBy: null,
    voidAt: null,
    notes: data.notes || null,
    cashierId: data.performedById,
    deviceId: null,
    synced: false,
    syncedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  // Save to IndexedDB
  let transactionId: number = 0;
  let transaction: Transaction;
  let items: TransactionItem[] = [];

  await db.transaction('rw', [db.transactions, db.transactionItems], async () => {
    // Add transaction and get auto-incremented ID
    transactionId = await db.transactions.add(transactionData as Transaction);

    // Get the created transaction
    transaction = await db.transactions.get(transactionId) as Transaction;

    // Create transaction items
    const itemsData: Omit<TransactionItem, 'id'>[] = data.items.map(item => ({
      transactionId,
      menuItemId: item.menuItemId,
      itemName: item.itemName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
      notes: null,
    }));

    await db.transactionItems.bulkAdd(itemsData as TransactionItem[]);

    // Get created items
    items = await db.transactionItems.where('transactionId').equals(transactionId).toArray();
  });

  return { transaction: transaction!, items };
}

/**
 * Get all offline transactions (not yet synced)
 */
export async function getOfflineTransactions(): Promise<Transaction[]> {
  return await db.transactions
    .where('synced')
    .equals(0) // false = 0 in IndexedDB
    .toArray();
}

/**
 * Get transaction by ID with items
 */
export async function getTransactionById(
  id: number
): Promise<{ transaction: Transaction; items: TransactionItem[] } | null> {
  const transaction = await db.transactions.get(id);
  if (!transaction) return null;

  const items = await db.transactionItems
    .where('transactionId')
    .equals(id)
    .toArray();

  return { transaction, items };
}

/**
 * Get all transactions for date range
 */
export async function getTransactionsByDateRange(
  startDate: Date,
  endDate: Date,
  outletId?: string
): Promise<Transaction[]> {
  const query = db.transactions
    .where('createdAt')
    .between(startDate, endDate, true, true);

  const transactions = await query.toArray();

  if (outletId) {
    return transactions.filter(t => t.outletId === outletId);
  }

  return transactions;
}

/**
 * Get today's transactions
 */
export async function getTodayTransactions(outletId?: string): Promise<Transaction[]> {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  return await getTransactionsByDateRange(startOfDay, endOfDay, outletId);
}

/**
 * Get transaction statistics for date range
 */
export async function getTransactionStats(
  startDate: Date,
  endDate: Date,
  outletId?: string
): Promise<{
  totalTransactions: number;
  totalRevenue: number;
  totalDiscount: number;
  totalTax: number;
  averageTransaction: number;
  paymentMethodBreakdown: Record<string, number>;
}> {
  const transactions = await getTransactionsByDateRange(startDate, endDate, outletId);

  const stats = transactions.reduce(
    (acc, t) => {
      acc.totalTransactions += 1;
      acc.totalRevenue += t.totalAmount;
      acc.totalDiscount += t.discountAmount;
      acc.totalTax += t.taxAmount;

      if (!acc.paymentMethodBreakdown[t.paymentMethod]) {
        acc.paymentMethodBreakdown[t.paymentMethod] = 0;
      }
      acc.paymentMethodBreakdown[t.paymentMethod] += t.totalAmount;

      return acc;
    },
    {
      totalTransactions: 0,
      totalRevenue: 0,
      totalDiscount: 0,
      totalTax: 0,
      averageTransaction: 0,
      paymentMethodBreakdown: {} as Record<string, number>,
    }
  );

  stats.averageTransaction = stats.totalTransactions > 0
    ? stats.totalRevenue / stats.totalTransactions
    : 0;

  return stats;
}

/**
 * Mark transaction as synced
 */
export async function markTransactionSynced(id: number): Promise<void> {
  await db.transactions.update(id, {
    synced: true,
    syncedAt: new Date(),
  });

}

/**
 * Delete offline transaction (use with caution)
 */
export async function deleteOfflineTransaction(id: number): Promise<void> {
  await db.transaction('rw', [db.transactions, db.transactionItems], async () => {
    await db.transactions.delete(id);
    await db.transactionItems.where('transactionId').equals(id).delete();
  });
}

/**
 * Get transaction count by payment method
 */
export async function getPaymentMethodStats(
  startDate: Date,
  endDate: Date,
  outletId?: string
): Promise<Array<{ method: string; count: number; total: number }>> {
  const transactions = await getTransactionsByDateRange(startDate, endDate, outletId);

  const methodMap = new Map<string, { count: number; total: number }>();

  transactions.forEach(t => {
    const existing = methodMap.get(t.paymentMethod) || { count: 0, total: 0 };
    methodMap.set(t.paymentMethod, {
      count: existing.count + 1,
      total: existing.total + t.totalAmount,
    });
  });

  return Array.from(methodMap.entries()).map(([method, stats]) => ({
    method,
    ...stats,
  }));
}

/**
 * Generate offline transaction code
 * Format: TRX-YYYYMMDD-XXXXX-OFFLINE
 */
export async function generateOfflineTransactionCode(outletId: string): Promise<string> {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

  const todayStart = new Date(today.setHours(0, 0, 0, 0));
  const todayEnd = new Date(today.setHours(23, 59, 59, 999));

  // Count today's offline transactions
  const count = await db.transactions
    .where('createdAt')
    .between(todayStart, todayEnd, true, true)
    .and(t => t.outletId === outletId)
    .count();

  const sequence = String(count + 1).padStart(5, '0');
  return `TRX-${dateStr}-${sequence}-OFFLINE`;
}

/**
 * Clear all synced transactions older than N days
 * Helps keep IndexedDB size manageable
 */
export async function clearOldSyncedTransactions(daysToKeep: number = 30): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

  const oldTransactions = await db.transactions
    .where('createdAt')
    .below(cutoffDate)
    .and(t => t.synced === true)
    .toArray();

  const ids = oldTransactions.map(t => t.id);

  await db.transaction('rw', [db.transactions, db.transactionItems], async () => {
    await db.transactions.bulkDelete(ids);

    // Delete associated items
    for (const id of ids) {
      await db.transactionItems.where('transactionId').equals(id).delete();
    }
  });

  return ids.length;
}
