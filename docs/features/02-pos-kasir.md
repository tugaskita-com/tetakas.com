# POS Kasir - Point of Sale System

Complete offline-first POS system with automatic sync, receipt printing, and stock management.

---

## Features

### Core Functionality
- **Product Grid Display** with category filtering
- **Shopping Cart** with real-time calculations
- **Multiple Payment Methods** (Cash, QRIS, Debit, E-Wallet, etc.)
- **Stock Validation** - Prevents overselling
- **Receipt Printing** - Thermal printer format
- **Transaction History** with search and filters

### Offline-First Architecture
- **Offline Transactions** - Works without internet
- **Auto-Sync** - Syncs to server when online
- **Manual Sync** - Force sync with button
- **Sync Status Indicator** - Shows pending transactions
- **Online/Offline Badge** - Visual connection status

### Stock Management
- **Real-time Stock Updates** - Deducts on sale
- **Stock Movement Tracking** - Full audit trail
- **Low Stock Alerts** - Visual warnings
- **Stock Validation** - Prevents negative stock

---

## File Structure

```
src/
├── app/
│   ├── kasir/
│   │   └── page.tsx                           # Main POS interface
│   └── api/
│       ├── menu-items/
│       │   ├── route.ts                       # GET (list), POST (create)
│       │   └── [id]/route.ts                  # GET, PUT, DELETE
│       ├── transactions/
│       │   └── route.ts                       # GET (list), POST (create)
│       └── outlets/
│           └── me/route.ts                    # GET current outlet
├── components/
│   ├── kasir/
│   │   └── Receipt.tsx                        # Receipt print component
│   └── ui/
│       └── badge.tsx                          # Badge component
└── lib/
    └── db/
        └── helpers/
            ├── transactions.ts                # Offline transaction helpers
            └── sync-transactions.ts           # Sync mechanism
```

---

## API Endpoints

### Menu Items API

#### GET `/api/menu-items`
Fetch all menu items for outlet

**Query Parameters:**
- `categoryId` (optional) - Filter by category
- `active` (optional) - Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Nasi Goreng",
      "price": 15000,
      "stockQuantity": 50,
      "active": true,
      "category": {
        "id": "uuid",
        "name": "Makanan Berat",
        "icon": "🍛"
      }
    }
  ],
  "count": 1
}
```

#### POST `/api/menu-items`
Create new menu item

**Request Body:**
```json
{
  "categoryId": "uuid",
  "name": "Nasi Goreng",
  "description": "Nasi goreng spesial",
  "price": 15000,
  "costPrice": 10000,
  "stockQuantity": 50,
  "stockUnit": "porsi",
  "minStockThreshold": 10,
  "imageUrl": "https://...",
  "active": true
}
```

#### PUT `/api/menu-items/[id]`
Update menu item

**Request Body:** (all fields optional)
```json
{
  "name": "Nasi Goreng Special",
  "price": 18000,
  "stockQuantity": 60
}
```

**Note:** Changing `stockQuantity` creates automatic stock movement record.

#### DELETE `/api/menu-items/[id]`
Soft delete menu item

**Response:**
```json
{
  "success": true,
  "message": "Menu item deleted successfully"
}
```

---

### Transactions API

#### GET `/api/transactions`
Fetch transactions

**Query Parameters:**
- `startDate` (optional) - Filter start date
- `endDate` (optional) - Filter end date
- `paymentMethod` (optional) - Filter by payment method
- `limit` (optional) - Results per page (default: 50)
- `offset` (optional) - Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "transactionCode": "TRX-20251116-00001",
      "total": 45000,
      "paymentMethod": "CASH",
      "items": [
        {
          "menuItem": {
            "name": "Nasi Goreng"
          },
          "quantity": 2,
          "price": 15000,
          "subtotal": 30000
        }
      ],
      "performedBy": {
        "name": "John Doe"
      },
      "createdAt": "2025-11-16T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

#### POST `/api/transactions`
Create new transaction

**Request Body:**
```json
{
  "items": [
    {
      "menuItemId": "uuid",
      "quantity": 2,
      "price": 15000,
      "subtotal": 30000
    }
  ],
  "subtotal": 30000,
  "discount": 0,
  "tax": 0,
  "total": 30000,
  "paymentMethod": "CASH",
  "amountPaid": 50000,
  "changeAmount": 20000,
  "customerName": "John",
  "notes": "Extra pedas"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "id": "uuid",
    "transactionCode": "TRX-20251116-00001",
    "total": 30000,
    "items": [...],
    "createdAt": "2025-11-16T10:30:00Z"
  }
}
```

**Features:**
- Automatically generates unique transaction code
- Deducts stock for each item
- Creates stock movement records
- Validates stock availability
- Atomic transaction (all-or-nothing)

---

### Outlets API

#### GET `/api/outlets/me`
Get current user's outlet

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Warteg Barokah",
    "type": "WARTEG",
    "address": "Jl. Sudirman No. 123",
    "city": "Jakarta",
    "province": "DKI Jakarta",
    "phone": "08123456789",
    "operatingHours": {
      "open": "08:00",
      "close": "20:00",
      "days": [1, 2, 3, 4, 5, 6]
    }
  }
}
```

---

## Offline Storage Helpers

### Transaction Helpers (`src/lib/db/helpers/transactions.ts`)

#### `createOfflineTransaction(data)`
Create transaction in IndexedDB for offline mode

```typescript
const result = await createOfflineTransaction({
  outletId: 'uuid',
  transactionCode: 'TRX-20251116-00001-OFFLINE',
  subtotal: 30000,
  discount: 0,
  tax: 0,
  total: 30000,
  paymentMethod: 'CASH',
  amountPaid: 50000,
  changeAmount: 20000,
  performedById: 'uuid',
  items: [
    {
      menuItemId: 'uuid',
      quantity: 2,
      price: 15000,
      subtotal: 30000,
    },
  ],
});
```

**Features:**
- Stores transaction locally
- Updates local stock
- Adds to sync queue
- Returns transaction and items

#### `getOfflineTransactions()`
Get all unsynced transactions

```typescript
const offline = await getOfflineTransactions();
console.log(`${offline.length} transactions pending sync`);
```

#### `getTodayTransactions(outletId?)`
Get today's transactions from IndexedDB

```typescript
const today = await getTodayTransactions();
const revenue = today.reduce((sum, t) => sum + t.total, 0);
```

#### `getTransactionStats(startDate, endDate, outletId?)`
Get statistics for date range

```typescript
const stats = await getTransactionStats(
  new Date('2025-11-01'),
  new Date('2025-11-30')
);

console.log(stats);
// {
//   totalTransactions: 100,
//   totalRevenue: 4500000,
//   totalDiscount: 50000,
//   totalTax: 0,
//   averageTransaction: 45000,
//   paymentMethodBreakdown: {
//     CASH: 3000000,
//     QRIS: 1500000
//   }
// }
```

#### `generateOfflineTransactionCode(outletId)`
Generate offline transaction code with OFFLINE suffix

```typescript
const code = await generateOfflineTransactionCode('uuid');
// "TRX-20251116-00001-OFFLINE"
```

#### `clearOldSyncedTransactions(daysToKeep = 30)`
Clean up old synced transactions to save space

```typescript
const deleted = await clearOldSyncedTransactions(30);
console.log(`Deleted ${deleted} old transactions`);
```

---

### Sync Helpers (`src/lib/db/helpers/sync-transactions.ts`)

#### `syncOfflineTransactions()`
Sync all offline transactions to server

```typescript
const result = await syncOfflineTransactions();

if (result.success) {
  console.log(`Synced ${result.synced} transactions`);
} else {
  console.log(`${result.synced} synced, ${result.failed} failed`);
  console.log(result.errors);
}
```

**Features:**
- Syncs all unsynced transactions
- Retries on network errors
- Marks successfully synced transactions
- Returns detailed results

#### `enableAutoSync(intervalMs = 60000)`
Enable automatic background sync

```typescript
// In your app component
useEffect(() => {
  const cleanup = enableAutoSync(60000); // Sync every minute
  return cleanup; // Cleanup on unmount
}, []);
```

**Features:**
- Periodic sync based on interval
- Listens for online/offline events
- Syncs immediately when connection restored
- Returns cleanup function

#### `syncSingleTransaction(transactionId)`
Sync specific transaction

```typescript
const success = await syncSingleTransaction('uuid');
if (success) {
  console.log('Transaction synced!');
}
```

#### `getSyncStatus()`
Get current sync status

```typescript
const status = await getSyncStatus();
console.log(status);
// {
//   totalOffline: 5,
//   oldestOfflineDate: Date('2025-11-15'),
//   isOnline: true
// }
```

---

## UI Components

### POS Kasir Page (`/kasir`)

**Features:**
- Responsive 3-column layout (2 cols for menu, 1 for cart)
- Search bar with real-time filtering
- Category filter buttons
- Menu grid with images, prices, stock badges
- Shopping cart with quantity controls
- Payment modal with multiple methods
- Online/Offline indicator
- Sync status badge
- Manual sync button

**Key Functions:**
- `addToCart(menuItem)` - Add item to cart
- `updateCartQuantity(id, delta)` - Increase/decrease quantity
- `removeFromCart(id)` - Remove item from cart
- `clearCart()` - Empty cart
- `handlePayment()` - Process payment (online or offline)
- `handleManualSync()` - Force sync offline transactions

**States:**
- `isOnline` - Connection status
- `offlineCount` - Number of pending sync transactions
- `cart` - Shopping cart items
- `showPaymentModal` - Payment dialog visibility
- `showReceipt` - Receipt display
- `loading` - Payment processing state

---

### Receipt Component

**Features:**
- Thermal printer format (80mm width)
- Print to PDF/Printer
- Download as TXT file
- Company header with logo
- Transaction details
- Itemized list with quantities
- Payment info with change
- Footer with thank you message

**Usage:**
```tsx
import { Receipt } from '@/components/kasir/Receipt';

<Receipt
  data={{
    transactionCode: 'TRX-20251116-00001',
    date: new Date(),
    outletName: 'Warteg Barokah',
    outletAddress: 'Jl. Sudirman No. 123',
    outletPhone: '08123456789',
    items: [
      {
        name: 'Nasi Goreng',
        quantity: 2,
        price: 15000,
        subtotal: 30000,
      },
    ],
    subtotal: 30000,
    discount: 0,
    tax: 0,
    total: 30000,
    paymentMethod: 'CASH',
    amountPaid: 50000,
    changeAmount: 20000,
    customerName: 'John',
    cashierName: 'Jane',
  }}
  onClose={() => setShowReceipt(false)}
/>
```

---

## Workflow

### Online Transaction Flow

1. Cashier adds items to cart
2. Clicks "Bayar" button
3. Selects payment method
4. Enters amount (for cash)
5. Clicks "Proses Pembayaran"
6. System calls POST `/api/transactions`
7. API validates stock availability
8. Creates transaction + items (atomic)
9. Deducts stock from menu items
10. Creates stock movement records
11. Returns transaction with code
12. Shows receipt dialog
13. Cashier prints receipt

### Offline Transaction Flow

1. System detects offline (navigator.onLine = false)
2. Shows "Offline" badge in header
3. Cashier proceeds normally
4. On payment, system:
   - Generates offline transaction code
   - Saves to IndexedDB
   - Updates local stock
   - Adds to sync queue
5. Shows receipt (marked as OFFLINE)
6. Increments offline counter badge
7. When connection restored:
   - Auto-sync triggered
   - Sends offline transactions to API
   - Marks as synced
   - Updates with server transaction code

### Sync Process

**Auto-Sync:**
- Runs every 60 seconds
- Checks for unsynced transactions
- Sends to server API
- Marks successful ones as synced
- Logs failed ones with errors

**Manual Sync:**
- User clicks sync button
- Shows spinning icon
- Syncs all pending transactions
- Shows result alert
- Updates offline counter

**Online Event:**
- Browser fires 'online' event
- Immediately triggers sync
- No wait for interval

---

## Stock Management

### Stock Deduction on Sale

When transaction is created:
1. Validates sufficient stock
2. Deducts quantity from `menuItem.stockQuantity`
3. Creates `StockMovement` record:
   ```
   movementType: OUT
   quantity: soldQuantity
   stockBefore: previousStock
   stockAfter: newStock
   reason: "Sale - TRX-20251116-00001"
   performedBy: cashierId
   transactionId: transactionId
   ```

### Stock Validation

```typescript
if (Number(menuItem.stockQuantity) < item.quantity) {
  throw new Error(
    `Insufficient stock for ${menuItem.name}. ` +
    `Available: ${menuItem.stockQuantity}, Required: ${item.quantity}`
  );
}
```

### Stock Movement Audit Trail

All stock changes tracked:
- **IN** - Purchase/Restock
- **OUT** - Sale
- **ADJUSTMENT** - Manual correction
- **WASTE** - Spoilage/Damage

Query stock movements:
```typescript
const movements = await prisma.stockMovement.findMany({
  where: {
    menuItemId: 'uuid',
    movementType: 'OUT',
  },
  orderBy: { createdAt: 'desc' },
});
```

---

## Testing

### Test Online Transaction

1. Go to http://localhost:3000/kasir
2. Add items to cart
3. Click "Bayar"
4. Select "Tunai"
5. Enter amount paid
6. Click "Proses Pembayaran"
7. Verify:
   - Success alert
   - Receipt shows
   - Stock decreased in DB
   - Transaction in Prisma Studio
   - Stock movement created

### Test Offline Transaction

1. Open DevTools > Network tab
2. Set throttling to "Offline"
3. Or in console: `window.dispatchEvent(new Event('offline'))`
4. Verify "Offline" badge appears
5. Add items and complete payment
6. Verify:
   - Success alert
   - Receipt shows with "-OFFLINE" code
   - "X belum sync" badge appears
7. Go back online
8. Wait for auto-sync (60s) or click sync button
9. Verify:
   - "X berhasil sync" alert
   - Offline counter resets
   - Transaction in database

### Test Stock Validation

1. Create menu item with stock = 5
2. Add 6 to cart
3. Try to pay
4. Verify error: "Stock tidak cukup!"

### Test Receipt Printing

1. Complete a transaction
2. Receipt modal appears
3. Click "Print"
4. Verify print dialog opens
5. Click "Download"
6. Verify TXT file downloads

---

## Configuration

### Auto-Sync Interval

Edit `src/app/kasir/page.tsx`:
```typescript
useEffect(() => {
  const cleanup = enableAutoSync(60000); // Change interval (ms)
  return cleanup;
}, []);
```

### Old Transaction Cleanup

Run periodically:
```typescript
// Keep 30 days of synced transactions
await clearOldSyncedTransactions(30);
```

### Transaction Code Format

Edit `src/app/api/transactions/route.ts`:
```typescript
function generateTransactionCode(outletId: string): Promise<string> {
  // Current format: TRX-YYYYMMDD-XXXXX
  // Customize as needed
}
```

---

## Troubleshooting

### Issue: Offline transactions not syncing

**Check:**
1. Browser console for errors
2. Network tab for failed requests
3. IndexedDB > TetaKasDB > transactions > `_synced` field

**Fix:**
```typescript
// Manual sync
import { syncOfflineTransactions } from '@/lib/db/helpers/sync-transactions';
const result = await syncOfflineTransactions();
console.log(result);
```

### Issue: Stock went negative

**Check:**
```sql
SELECT * FROM menu_items WHERE stock_quantity < 0;
```

**Fix:**
```typescript
// Correct the stock
await prisma.menuItem.update({
  where: { id: 'uuid' },
  data: { stockQuantity: 0 },
});
```

### Issue: Receipt not printing

**Check:**
1. Pop-up blocker disabled
2. Browser print permissions
3. Console for print errors

**Alternative:**
- Use "Download" button instead
- Send TXT file to thermal printer software

---

## Future Enhancements

- [ ] Discount system (percentage, fixed amount, promo codes)
- [ ] Tax calculations (PPN, service charge)
- [ ] Customer accounts (loyalty, credit)
- [ ] Split payment (cash + card)
- [ ] Table management (dine-in)
- [ ] Kitchen display system (KDS)
- [ ] Receipt customization (logo, footer text)
- [ ] Barcode scanner support
- [ ] Cash drawer integration
- [ ] Daily report (shift, cashier)
- [ ] Void/Refund transactions
- [ ] Tips calculation

---

**Last Updated:** 2025-11-16
