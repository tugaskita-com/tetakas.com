# 🚀 FLOW TESTING - POS KASIR TETAKAS

## 📋 Persiapan Testing

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (8 default categories)
npx prisma db seed
```

### 3. Setup Environment Variables
Pastikan `.env` sudah terisi:
```
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
# Email settings (Mailtrap untuk dev)
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="..."
SMTP_PASS="..."
EMAIL_FROM="noreply@tetakas.com"
```

### 4. Run Development Server
```bash
npm run dev
```

Buka browser: http://localhost:3000

---

## ✅ FLOW 1: REGISTRASI & ONBOARDING

### Step 1: Register Akun Baru
1. Buka http://localhost:3000
2. Klik "Daftar" atau langsung ke `/register`
3. Isi form:
   - Nama: "John Doe"
   - Email: "john@example.com"
   - Password: "password123"
   - (Phone opsional)
4. Klik "Daftar"

**Expected Result:**
- Success message muncul
- Email verifikasi ter-send ke Mailtrap
- User belum bisa login (active: false)

### Step 2: Verifikasi Email
1. Buka Mailtrap inbox
2. Cari email "Verifikasi Email Anda"
3. Klik link verifikasi atau copy token
4. Paste token di `/verify-email?token=...`

**Expected Result:**
- Success message "Email berhasil diverifikasi"
- User.active = true
- Redirect ke login page

### Step 3: Login
1. Login dengan email & password
2. Klik "Masuk"

**Expected Result:**
- Login berhasil
- Karena belum setup outlet, auto-redirect ke `/onboarding/setup-outlet`

### Step 4: Setup Outlet (5-Step Wizard)

**Step 1 - Info Dasar:**
- Nama Warung: "Warteg Barokah"
- Tipe: Pilih "WARTEG" (icon grid)
- Klik "Lanjut"

**Step 2 - Alamat:**
- Alamat Lengkap: "Jl. Sudirman No. 123"
- Kota: "Jakarta Selatan"
- Provinsi: "DKI Jakarta"
- Kode Pos: "12190"
- Klik "Lanjut"

**Step 3 - Jam Operasional:**
- Jam Buka: "08:00"
- Jam Tutup: "20:00"
- Hari Operasional: Centang Senin-Sabtu
- Klik "Lanjut"

**Step 4 - Upload Logo (Opsional):**
- Upload gambar atau skip
- Klik "Lanjut"

**Step 5 - Konfirmasi:**
- Review semua data
- Klik "Selesai"

**Expected Result:**
- Outlet created successfully
- 8 default categories auto-created:
  1. 🍛 Makanan Berat
  2. 🍪 Makanan Ringan
  3. ☕ Minuman Panas
  4. 🥤 Minuman Dingin
  5. 🍗 Lauk Pauk
  6. 🥗 Sayuran
  7. 🌶️ Sambal & Pelengkap
  8. 📦 Lain-lain
- 7-day trial subscription created
- Redirect ke `/dashboard`

---

## ✅ FLOW 2: DASHBOARD

### Cek Dashboard
Di dashboard harusnya tampil:
- Welcome message dengan nama user
- Email & role
- Nama warung
- Quick stats cards (transaksi, produk, kategori)
- Button **"🧾 POS Kasir"** di header
- Button "📊 Riwayat Transaksi"

**Test Navigation:**
- Klik "POS Kasir" → redirect ke `/kasir`
- Klik "Riwayat Transaksi" → redirect ke `/transactions`
- Klik "Dashboard" (di header) → kembali ke dashboard

---

## ✅ FLOW 3: TAMBAH MENU ITEM (Manual via Prisma Studio)

Karena belum ada UI untuk add menu, kita tambah manual dulu:

### Via Prisma Studio:
```bash
npx prisma studio
```

1. Buka `MenuItem` table
2. Klik "Add record"
3. Isi data:
   ```
   name: "Nasi Goreng"
   categoryId: <pilih category "Makanan Berat">
   outletId: <outletId dari user>
   price: 15000
   costPrice: 10000
   stockQuantity: 50
   stockUnit: "porsi"
   minStockThreshold: 10
   active: true
   deleted: false
   ```
4. Save

**Tambah 3-5 menu items dengan variasi category**

Contoh menu:
- Nasi Goreng (Makanan Berat) - Rp 15,000 - Stock: 50
- Mie Ayam (Makanan Berat) - Rp 12,000 - Stock: 30
- Es Teh Manis (Minuman Dingin) - Rp 5,000 - Stock: 100
- Kopi Hitam (Minuman Panas) - Rp 8,000 - Stock: 50
- Gorengan (Makanan Ringan) - Rp 2,000 - Stock: 20

---

## ✅ FLOW 4: POS KASIR - TRANSAKSI ONLINE

### Step 1: Buka POS Kasir
1. Dari dashboard, klik "🧾 POS Kasir"
2. Atau langsung ke http://localhost:3000/kasir

**Expected UI:**
- Header dengan nama kasir
- Online badge (hijau) di pojok kanan
- Search bar
- Category filter buttons (Semua + 8 categories)
- Menu grid (2-4 columns)
- Shopping cart sidebar (kanan)
- Button "Bayar" & "Kosongkan"

### Step 2: Filter & Search Menu
**Test Category Filter:**
- Klik "Semua" → tampil semua menu
- Klik "Makanan Berat" → hanya nasi goreng & mie ayam
- Klik "Minuman Dingin" → hanya es teh

**Test Search:**
- Ketik "nasi" → hanya nasi goreng muncul
- Ketik "ayam" → mie ayam muncul
- Clear search

### Step 3: Add Items to Cart
1. Klik card "Nasi Goreng" → masuk ke cart (qty: 1)
2. Klik lagi "Nasi Goreng" → qty jadi 2
3. Klik "Mie Ayam" → masuk ke cart (qty: 1)
4. Klik "Es Teh Manis" 2x → qty jadi 2

**Expected di Cart:**
```
Nasi Goreng
  2 x Rp 15,000 = Rp 30,000
  [- 2 +] [🗑️]

Mie Ayam
  1 x Rp 12,000 = Rp 12,000
  [- 1 +] [🗑️]

Es Teh Manis
  2 x Rp 5,000 = Rp 10,000
  [- 2 +] [🗑️]

Subtotal: Rp 52,000
Total: Rp 52,000
```

### Step 4: Test Cart Functions
**Test Quantity Controls:**
- Klik [+] pada Nasi Goreng → qty jadi 3, subtotal Rp 45,000
- Klik [-] pada Nasi Goreng → qty jadi 2, subtotal Rp 30,000
- Klik [-] sampai qty = 0 → item hilang dari cart

**Test Remove:**
- Klik 🗑️ pada Mie Ayam → item langsung hilang

**Test Stock Validation:**
- Klik [+] pada item sampai melebihi stock
- Expected: Alert "Stock tidak cukup! Tersedia: X"

**Test Clear Cart:**
- Klik "Kosongkan"
- Expected: Cart kosong, total Rp 0

### Step 5: Proses Pembayaran
Re-add items ke cart, lalu:

1. Klik "Bayar"
2. Modal pembayaran muncul

**Modal Content:**
- Total Bayar: Rp 52,000 (besar, biru)
- Metode Pembayaran: Grid 2x2
  - Tunai
  - QRIS
  - Debit
  - E-Wallet
- Input Jumlah Bayar (hanya untuk Tunai)
- Input Nama Pelanggan (opsional)
- Input Catatan (opsional)
- Button "Batal" & "Proses Pembayaran"

**Test Payment Method:**
1. **Metode: Tunai**
   - Pilih "Tunai"
   - Masukkan Rp 100,000
   - Expected: "Kembalian: Rp 48,000" (hijau)
   - Klik "Proses Pembayaran"

2. **Metode: QRIS**
   - Pilih "QRIS"
   - Input jumlah bayar hilang
   - Klik "Proses Pembayaran"

**Expected Result Setelah Bayar:**
- Alert "Transaksi berhasil!"
- Receipt modal muncul
- Cart kosong
- Stock menu items berkurang di database

### Step 6: Cek Receipt
**Receipt Content:**
- Header: Nama warung, alamat, phone
- No. Transaksi: TRX-YYYYMMDD-00001
- Tanggal: DD/MM/YYYY HH:MM
- Kasir: Nama user
- Items list dengan qty & harga
- Subtotal, Diskon (0), Pajak (0), Total
- Metode Bayar: Tunai
- Bayar: Rp 100,000
- Kembalian: Rp 48,000
- Footer: "Terima Kasih!" + policy

**Test Receipt Actions:**
- Klik "Download" → file TXT terdownload
- Klik "Print" → print dialog muncul
- Klik "✕" → modal tutup

---

## ✅ FLOW 5: VALIDASI STOCK DEDUCTION

### Cek di Database (Prisma Studio)
```bash
npx prisma studio
```

**1. Cek MenuItem Stock:**
- Buka table `MenuItem`
- Cari "Nasi Goreng"
- Stock harusnya berkurang: 50 - 2 = 48

**2. Cek Transaction:**
- Buka table `Transaction`
- Harusnya ada 1 record baru
- Check fields:
  ```
  transactionCode: TRX-20251120-00001
  subtotal: 52000
  discountAmount: 0
  taxAmount: 0
  totalAmount: 52000
  paymentMethod: CASH
  paymentAmount: 100000
  changeAmount: 48000
  cashierId: <user id>
  ```

**3. Cek TransactionItem:**
- Buka table `TransactionItem`
- Harusnya ada 3 records (Nasi Goreng, Mie Ayam, Es Teh)
- Check itemName, quantity, unitPrice, subtotal

**4. Cek StockMovement:**
- Buka table `StockMovement`
- Harusnya ada 3 records
- Check fields:
  ```
  movementType: SALE
  quantity: 2 (untuk Nasi Goreng)
  stockBefore: 50
  stockAfter: 48
  referenceType: TRANSACTION
  referenceId: <transaction id>
  reason: "Sale - TRX-..."
  performedBy: <user id>
  ```

---

## ✅ FLOW 6: RIWAYAT TRANSAKSI

### Step 1: Buka Transactions Page
1. Dari dashboard, klik "📊 Riwayat Transaksi"
2. Atau langsung ke http://localhost:3000/transactions

**Expected UI:**
- Header "Riwayat Transaksi"
- Stats cards:
  - Total Transaksi: 1
  - Total Pendapatan: Rp 52,000
  - Total Diskon: Rp 0
- Filter section:
  - Search input
  - Dropdown payment method
  - Date range inputs
  - Button "Reset Filter" & "Export CSV"
- Table with columns:
  - Kode Transaksi
  - Tanggal
  - Total
  - Metode
  - Pelanggan (kosong)
  - Kasir
  - Aksi (👁️)

### Step 2: Test Filters
**Test Search:**
- Ketik "TRX-" → transaksi muncul
- Ketik nama kasir → transaksi muncul
- Ketik random → no data

**Test Payment Method Filter:**
- Pilih "Tunai" → transaksi muncul
- Pilih "QRIS" → no data

**Test Date Filter:**
- Start Date: hari ini
- End Date: hari ini
- Transaksi muncul

**Test Reset:**
- Klik "Reset Filter" → semua filter clear

### Step 3: View Detail
1. Klik icon 👁️ pada transaksi
2. Modal detail muncul

**Modal Content:**
- Kode Transaksi: TRX-...
- Tanggal: DD/MM/YYYY HH:MM
- Metode Pembayaran: Tunai
- Kasir: John Doe
- Items list dengan qty & harga
- Summary:
  - Subtotal: Rp 52,000
  - Diskon: - (jika ada)
  - Pajak: - (jika ada)
  - Total: Rp 52,000
  - Bayar: Rp 100,000
  - Kembalian: Rp 48,000

3. Klik "✕" untuk tutup

### Step 4: Export CSV
1. Klik "Export CSV"
2. File `Transaksi-YYYY-MM-DD.csv` terdownload
3. Buka file CSV
4. Expected columns: Kode Transaksi, Tanggal, Total, Metode Bayar, Pelanggan, Kasir

---

## ✅ FLOW 7: PAGINATION (Optional)

Jika sudah ada 20+ transaksi:
- Test "Sebelumnya" button (disabled di page 1)
- Test "Selanjutnya" button
- Check "Menampilkan 1-20 dari X"

---

## ✅ FLOW 8: MULTIPLE TRANSACTIONS

Lakukan 3-5 transaksi berbeda:

**Transaksi 1: Tunai**
- Items: 2x Nasi Goreng, 1x Es Teh
- Total: Rp 35,000
- Bayar: Rp 50,000
- Kembalian: Rp 15,000

**Transaksi 2: QRIS**
- Items: 1x Mie Ayam, 2x Kopi Hitam
- Total: Rp 28,000
- Metode: QRIS

**Transaksi 3: E-Wallet**
- Items: 5x Gorengan, 1x Es Teh
- Total: Rp 15,000
- Metode: E-Wallet

**Validasi:**
- Semua transaksi tampil di `/transactions`
- Stats card update correctly
- Stock menu items berkurang
- StockMovement records created
- Filter by payment method works

---

## ✅ FLOW 9: EDGE CASES

### Test 1: Stock Habis
1. Ubah stock menu item jadi 0 (via Prisma Studio)
2. Refresh POS page
3. Click menu item
4. Expected: Alert "Stock habis!"

### Test 2: Insufficient Stock
1. Set stock menu item = 5
2. Add 5x ke cart (berhasil)
3. Try add 1x lagi
4. Expected: Alert "Stock tidak cukup! Tersedia: 5"

### Test 3: Empty Cart Payment
1. Kosongkan cart
2. Klik "Bayar"
3. Expected: Button "Bayar" disabled

### Test 4: Insufficient Payment (Cash)
1. Add items total Rp 50,000
2. Klik "Bayar" → Pilih "Tunai"
3. Input Rp 40,000
4. Klik "Proses Pembayaran"
5. Expected: Alert "Jumlah bayar kurang!"

### Test 5: Transaction Code Uniqueness
1. Buat 10 transaksi dalam hari yang sama
2. Check transaction codes:
   - TRX-20251120-00001
   - TRX-20251120-00002
   - TRX-20251120-00003
   - ... dst
3. Expected: No duplicate codes

---

## 🔧 TROUBLESHOOTING

### Issue: Menu items tidak muncul
**Solution:**
- Cek di Prisma Studio: `MenuItem.active = true` dan `deleted = false`
- Cek `outletId` sesuai dengan user's outlet
- Refresh browser

### Issue: Transaction gagal (400/500)
**Solution:**
- Check browser console for errors
- Check terminal logs
- Verify database connection
- Check Prisma schema sync: `npx prisma generate`

### Issue: Stock tidak berkurang
**Solution:**
- Check `StockMovement` table ada record baru
- Check `Transaction` berhasil created
- Check `referenceId` match dengan `transaction.id`

### Issue: Receipt tidak print
**Solution:**
- Allow pop-ups di browser
- Gunakan "Download" instead
- Check browser print settings

---

## 📊 SUCCESS CRITERIA

✅ User bisa register & verify email
✅ Onboarding wizard 5-step selesai
✅ 8 default categories ter-create
✅ Dashboard tampil dengan benar
✅ POS kasir bisa add items to cart
✅ Category filter & search works
✅ Transaksi berhasil dengan berbagai payment methods
✅ Stock berkurang otomatis
✅ StockMovement records created
✅ Receipt tampil & bisa diprint/download
✅ Transaction history tampil semua data
✅ Filter & search di transactions works
✅ Detail modal shows correct data
✅ Export CSV works
✅ Edge cases handled correctly

---

## 📝 TESTING CHECKLIST

Print atau copy checklist ini untuk testing:

```
[ ] Register akun baru
[ ] Verify email via Mailtrap
[ ] Login berhasil
[ ] Setup outlet (5 steps)
[ ] Default categories created
[ ] Dashboard tampil
[ ] Add 5 menu items via Prisma Studio
[ ] Buka POS Kasir
[ ] Test category filter
[ ] Test search menu
[ ] Add items to cart
[ ] Test quantity controls
[ ] Test remove items
[ ] Test clear cart
[ ] Test stock validation
[ ] Proses pembayaran Tunai
[ ] Receipt tampil & print
[ ] Stock berkurang di database
[ ] StockMovement records created
[ ] Proses pembayaran QRIS
[ ] Proses pembayaran E-Wallet
[ ] Buka Riwayat Transaksi
[ ] Test search transactions
[ ] Test payment method filter
[ ] Test date range filter
[ ] View detail transaction
[ ] Export CSV
[ ] Test empty cart payment
[ ] Test insufficient payment
[ ] Test stock habis
[ ] Buat 10 transaksi total
[ ] Verify transaction codes unique
[ ] Check stats cards update
```

---

**Selamat Testing! 🚀**

Kalau ada bug atau error, catat:
1. Step yang error
2. Error message
3. Screenshot
4. Browser console logs

Lalu report ke developer!
