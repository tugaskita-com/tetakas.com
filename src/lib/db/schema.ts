import Dexie, { Table } from 'dexie';

// ========================================
// TYPE DEFINITIONS (Mirror PostgreSQL Schema)
// ========================================

export type UserRole = 'SUPER_ADMIN' | 'OUTLET_OWNER' | 'CASHIER';
export type OutletType = 'WARTEG' | 'RM_PADANG' | 'CAFE' | 'RUMAH_MAKAN' | 'KEDAI_KOPI' | 'OTHER';
export type PaymentMethod = 'CASH' | 'DEBIT_CARD' | 'CREDIT_CARD' | 'E_WALLET' | 'QRIS' | 'BANK_TRANSFER';
export type TransactionStatus = 'COMPLETED' | 'VOIDED' | 'PENDING';
export type StockMovementType = 'IN' | 'OUT' | 'ADJUSTMENT' | 'OPNAME' | 'SALE' | 'RETURN' | 'WASTE';
export type SyncAction = 'CREATE' | 'UPDATE' | 'DELETE';
export type SubscriptionTier = 'BASIC' | 'BUSINESS' | 'PREMIUM';
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'TRIAL';

// ========================================
// MODELS
// ========================================

export interface User {
  id: string;
  outletId: string | null;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  active: boolean;
  emailVerified: Date | null;
  verificationToken: string | null;
  resetToken: string | null;
  resetTokenExpiry: Date | null;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Outlet {
  id: string;
  name: string;
  type: OutletType;
  address: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
  phone: string | null;
  email: string | null;
  operatingHours: {
    open: string;
    close: string;
    days: number[]; // [0-6] for Sunday-Saturday
  } | null;
  logoUrl: string | null;
  settings: {
    tutorialCompleted?: boolean;
    currency?: string;
    timezone?: string;
    tax?: number;
    serviceFee?: number;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  outletId: string;
  name: string;
  icon: string | null;
  orderIndex: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  outletId: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  costPrice: number | null;
  stockQuantity: number;
  stockUnit: string;
  minStockThreshold: number | null;
  imageUrl: string | null; // "idb://blobs/[uuid]" for local blobs or URL for CDN
  active: boolean;
  deleted: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface Transaction {
  id: number;
  outletId: string;
  transactionCode: string;
  transactionDate: Date;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentAmount: number;
  changeAmount: number;
  status: TransactionStatus;
  voidReason: string | null;
  voidBy: string | null;
  voidAt: Date | null;
  cashierId: string;
  notes: string | null;
  deviceId: string | null;
  synced: boolean;
  syncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionItem {
  id: number;
  transactionId: number;
  menuItemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes: string | null;
}

export interface StockMovement {
  id?: number;
  outletId: string;
  menuItemId: string;
  movementType: StockMovementType;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  unitCost: number | null;
  referenceType: string | null;
  referenceId: number | null;
  reason: string | null;
  notes: string | null;
  performedBy: string;
  synced: boolean;
  syncedAt: Date | null;
  createdAt: Date;
}

export interface ImageBlob {
  id: string; // UUID
  blob: Blob;
  size: number;
  mimeType: string;
  createdAt: Date;
}

export interface SyncQueue {
  id?: number;
  outletId: string;
  entityType: 'user' | 'outlet' | 'category' | 'menu_item' | 'stock_movement' | 'transaction' | 'transaction_item';
  entityId: string;
  action: SyncAction;
  payload: Record<string, unknown>;
  retryCount: number;
  maxRetries: number;
  synced: boolean;
  syncedAt: Date | null;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subscription {
  id: string;
  outletId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  price: number;
  paymentMethod: string | null;
  paymentProof: string | null;
  autoRenew: boolean;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// DEXIE DATABASE CLASS
// ========================================

export class TetaKasDB extends Dexie {
  // Declare tables
  users!: Table<User, string>;
  outlets!: Table<Outlet, string>;
  categories!: Table<Category, string>;
  menuItems!: Table<MenuItem, string>;
  transactions!: Table<Transaction, number>;
  transactionItems!: Table<TransactionItem, number>;
  stockMovements!: Table<StockMovement, number>;
  imageBlobs!: Table<ImageBlob, string>;
  syncQueue!: Table<SyncQueue, number>;
  subscriptions!: Table<Subscription, string>;

  constructor() {
    super('TetaKasDB');

    // Define schema version 1
    this.version(1).stores({
      users: 'id, outletId, email, role',
      outlets: 'id, type',
      categories: 'id, outletId, orderIndex, active',
      menuItems: 'id, outletId, categoryId, deleted, active, name',
      transactions: '++id, outletId, transactionCode, cashierId, transactionDate, synced, status',
      transactionItems: '++id, transactionId, menuItemId',
      stockMovements: '++id, outletId, menuItemId, movementType, synced, createdAt',
      imageBlobs: 'id, size, createdAt',
      syncQueue: '++id, outletId, entityType, synced, createdAt',
      subscriptions: 'id, outletId, status, endDate',
    });
  }
}

// ========================================
// SINGLETON INSTANCE
// ========================================

export const db = new TetaKasDB();

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Clear all data in IndexedDB (use with caution!)
 */
export async function clearAllData() {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
}

/**
 * Get database statistics
 */
export async function getDBStats() {
  const stats = await Promise.all(
    db.tables.map(async (table) => ({
      name: table.name,
      count: await table.count(),
    }))
  );

  return stats;
}

/**
 * Check if database is initialized (has outlet data)
 */
export async function isDBInitialized(): Promise<boolean> {
  const outletCount = await db.outlets.count();
  return outletCount > 0;
}

/**
 * Get current outlet from IndexedDB
 */
export async function getCurrentOutlet(): Promise<Outlet | null> {
  const outlet = await db.outlets.limit(1).first();
  return outlet || null;
}

/**
 * Get current user from IndexedDB
 */
export async function getCurrentUser(): Promise<User | null> {
  const user = await db.users.limit(1).first();
  return user || null;
}
