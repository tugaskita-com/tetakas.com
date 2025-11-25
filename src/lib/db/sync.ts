import { db, SyncQueue, SyncAction } from './schema';

// ========================================
// SYNC QUEUE MANAGER
// ========================================

export interface AddToSyncQueueParams {
  outletId: string;
  entityType: SyncQueue['entityType'];
  entityId: string;
  action: SyncAction;
  payload: Record<string, unknown>;
}

/**
 * Add item to sync queue
 */
export async function addToSyncQueue(params: AddToSyncQueueParams): Promise<number> {
  const now = new Date();

  const queueItem: SyncQueue = {
    outletId: params.outletId,
    entityType: params.entityType,
    entityId: params.entityId,
    action: params.action,
    payload: params.payload,
    retryCount: 0,
    maxRetries: 3,
    synced: false,
    syncedAt: null,
    lastError: null,
    createdAt: now,
    updatedAt: now,
  };

  const id = await db.syncQueue.add(queueItem);
  return id;
}

/**
 * Get pending sync items (not synced yet)
 */
export async function getPendingSyncItems(limit: number = 50): Promise<SyncQueue[]> {
  return await db.syncQueue
    .where('synced')
    .equals(0) // false
    .and((item) => item.retryCount < item.maxRetries)
    .limit(limit)
    .sortBy('createdAt');
}

/**
 * Mark sync item as synced
 */
export async function markSyncItemAsSynced(id: number): Promise<void> {
  await db.syncQueue.update(id, {
    synced: true,
    syncedAt: new Date(),
    updatedAt: new Date(),
  });
}

/**
 * Mark sync item as failed and increment retry count
 */
export async function markSyncItemAsFailed(id: number, error: string): Promise<void> {
  const item = await db.syncQueue.get(id);
  if (!item) return;

  await db.syncQueue.update(id, {
    retryCount: item.retryCount + 1,
    lastError: error,
    updatedAt: new Date(),
  });
}

/**
 * Delete synced items older than X days (cleanup)
 */
export async function cleanupSyncedItems(daysOld: number = 7): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  const itemsToDelete = await db.syncQueue
    .where('synced')
    .equals(1) // true
    .and((item) => item.syncedAt !== null && item.syncedAt < cutoffDate)
    .toArray();

  if (itemsToDelete.length > 0) {
    await db.syncQueue.bulkDelete(itemsToDelete.map((item) => item.id!));
  }

  return itemsToDelete.length;
}

/**
 * Get sync queue statistics
 */
export async function getSyncQueueStats() {
  const total = await db.syncQueue.count();
  const pending = await db.syncQueue.where('synced').equals(0).count();
  const synced = await db.syncQueue.where('synced').equals(1).count();
  const failed = await db.syncQueue
    .where('synced')
    .equals(0)
    .and((item) => item.retryCount >= item.maxRetries)
    .count();

  return {
    total,
    pending,
    synced,
    failed,
  };
}

// ========================================
// SYNC EXECUTOR
// ========================================

export interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors: Array<{ id: number; error: string }>;
}

/**
 * Execute sync - send pending items to server
 */
export async function executeSync(apiBaseUrl: string = '/api'): Promise<SyncResult> {
  const pendingItems = await getPendingSyncItems(50);

  if (pendingItems.length === 0) {
    return {
      success: true,
      synced: 0,
      failed: 0,
      errors: [],
    };
  }

  let syncedCount = 0;
  let failedCount = 0;
  const errors: Array<{ id: number; error: string }> = [];

  for (const item of pendingItems) {
    try {
      // Determine API endpoint based on entity type
      const endpoint = getEndpointForEntity(item.entityType, item.action);

      // Send to server
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: getHttpMethod(item.action),
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item.payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      // Mark as synced
      await markSyncItemAsSynced(item.id!);
      syncedCount++;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await markSyncItemAsFailed(item.id!, errorMessage);
      failedCount++;
      errors.push({ id: item.id!, error: errorMessage });
    }
  }

  return {
    success: failedCount === 0,
    synced: syncedCount,
    failed: failedCount,
    errors,
  };
}

/**
 * Get API endpoint for entity type and action
 */
function getEndpointForEntity(entityType: SyncQueue['entityType'], action: SyncAction): string {
  const endpoints: Record<SyncQueue['entityType'], string> = {
    user: '/users',
    outlet: '/outlets',
    category: '/categories',
    menu_item: '/menu-items',
    stock_movement: '/stock-movements',
    transaction: '/transactions',
    transaction_item: '/transaction-items',
  };

  const base = endpoints[entityType];

  // For DELETE, append /id
  if (action === 'DELETE') {
    return base; // Will be handled by payload containing id
  }

  return base;
}

/**
 * Get HTTP method for sync action
 */
function getHttpMethod(action: SyncAction): string {
  switch (action) {
    case 'CREATE':
      return 'POST';
    case 'UPDATE':
      return 'PUT';
    case 'DELETE':
      return 'DELETE';
    default:
      return 'POST';
  }
}

// ========================================
// AUTO-SYNC HELPER
// ========================================

let syncInterval: NodeJS.Timeout | null = null;

/**
 * Start auto-sync with interval (in milliseconds)
 */
export function startAutoSync(intervalMs: number = 60000): void {
  if (syncInterval) {
    clearInterval(syncInterval);
  }

  syncInterval = setInterval(async () => {
    if (navigator.onLine) {
      try {
        await executeSync();
      } catch (error) {
        console.error('Auto-sync failed:', error);
      }
    }
  }, intervalMs);
}

/**
 * Stop auto-sync
 */
export function stopAutoSync(): void {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

/**
 * Check if online and trigger sync
 */
export async function syncIfOnline(): Promise<SyncResult | null> {
  if (!navigator.onLine) {
    return null;
  }

  return await executeSync();
}
