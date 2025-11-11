# Panduan Setup - Tetakas.com Authentication System

Panduan lengkap untuk setup dan menjalankan sistem autentikasi Tetakas.com.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Database Setup](#database-setup)
4. [Environment Variables](#environment-variables)
5. [Running the Application](#running-the-application)
6. [Testing Authentication Flow](#testing-authentication-flow)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Pastikan Anda sudah menginstall:
- **Node.js** (v18 atau lebih baru)
- **npm** atau **yarn**
- **PostgreSQL** (v14 atau lebih baru)
- **Mailtrap Account** (untuk email testing)
- **Google reCAPTCHA v3** (Site Key & Secret Key)

---

## Installation

### 1. Clone Repository (jika belum)
```bash
git clone https://github.com/yourusername/tetakas.com.git
cd tetakas.com
```

### 2. Install Dependencies
```bash
npm install
```

Dependencies yang terinstall:
- **next-auth** (v5 beta) - Authentication
- **@prisma/client** & **prisma** - Database ORM
- **bcryptjs** - Password hashing
- **zod** - Schema validation
- **react-hook-form** - Form management
- **nodemailer** - Email sending
- **react-google-recaptcha-v3** - reCAPTCHA
- **shadcn/ui** - UI components
- **dexie** - IndexedDB (untuk offline support)

---

## Database Setup

### 1. Install PostgreSQL

**MacOS (dengan Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download installer dari [postgresql.org](https://www.postgresql.org/download/windows/)

### 2. Create Database

Masuk ke PostgreSQL CLI:
```bash
psql postgres
```

Buat database baru:
```sql
CREATE DATABASE tetakas_db;
CREATE USER tetakas_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE tetakas_db TO tetakas_user;
\q
```

### 3. Update DATABASE_URL di .env

Edit file `.env`:
```env
DATABASE_URL="postgresql://tetakas_user:your_secure_password@localhost:5432/tetakas_db?schema=public"
```

---

## Environment Variables

### 1. Copy .env.example ke .env
```bash
cp .env.example .env
```

### 2. Update .env dengan kredensial Anda

#### A. Database
```env
DATABASE_URL="postgresql://tetakas_user:your_secure_password@localhost:5432/tetakas_db?schema=public"
```

#### B. NextAuth
Generate secret dengan command:
```bash
openssl rand -base64 32
```

Masukkan hasilnya:
```env
NEXTAUTH_SECRET="hasil_dari_command_di_atas"
NEXTAUTH_URL="http://localhost:3000"
```

#### C. Email (Mailtrap)

1. **Buat akun di [Mailtrap.io](https://mailtrap.io/)**
2. Buat inbox baru
3. Copy SMTP credentials
4. Update `.env`:

```env
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT="2525"
SMTP_USER="your_mailtrap_username"
SMTP_PASSWORD="your_mailtrap_password"
SMTP_FROM="noreply@tetakas.com"
SMTP_FROM_NAME="Tetakas.com"
```

**Cara dapat SMTP credentials Mailtrap:**
- Login ke Mailtrap.io
- Pilih inbox Anda
- Klik tab "SMTP Settings"
- Pilih "Nodemailer" dari dropdown
- Copy credentials yang muncul

#### D. Google reCAPTCHA v3

1. **Buat reCAPTCHA di [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin/create)**
2. Pilih:
   - Label: `Tetakas.com`
   - reCAPTCHA type: `reCAPTCHA v3`
   - Domains: `localhost` (untuk development)
3. Copy Site Key dan Secret Key
4. Update `.env`:

```env
NEXT_PUBLIC_RECAPTCHA_SITE_KEY="your_site_key_here"
RECAPTCHA_SECRET_KEY="your_secret_key_here"
```

---

## Running the Application

### 1. Generate Prisma Client
```bash
npx prisma generate
```

### 2. Run Database Migration
```bash
npx prisma migrate dev --name init
```

Ini akan:
- Membuat semua tables berdasarkan schema.prisma
- Generate Prisma Client
- Siap untuk development

### 3. (Optional) Seed Database
Jika Anda ingin populate database dengan data dummy:
```bash
npx prisma db seed
```
*Note: Seed file belum dibuat, Anda bisa buat nanti di `prisma/seed.ts`*

### 4. Start Development Server
```bash
npm run dev
```

Aplikasi akan berjalan di: **http://localhost:3000**

---

## Testing Authentication Flow

### 1. Test Registrasi

1. Buka http://localhost:3000
2. Klik tombol **"Coba Gratis"** di navbar
3. Fill form registrasi:
   - Nama: `Test User`
   - Email: `test@example.com`
   - Password: `Test1234`
   - Confirm Password: `Test1234`
   - No. Telepon: `08123456789` (opsional)
4. Klik **"Daftar Sekarang"**
5. Cek Mailtrap inbox untuk email verifikasi
6. Klik link verifikasi di email

### 2. Test Login

1. Klik tombol **"Login"** di navbar
2. Masukkan:
   - Email: `test@example.com`
   - Password: `Test1234`
3. Klik **"Login"**
4. Jika berhasil, Anda akan diredirect ke `/dashboard`

### 3. Test Setup Warung

Setelah login pertama kali:
1. Anda akan otomatis diredirect ke `/setup/warung`
2. Fill form setup warung:
   - Nama Warung: `Warung Test`
   - Jenis Warung: `Warteg`
   - Alamat, Kota, dll (opsional)
3. Klik **"Mulai Sekarang"**
4. Anda akan diredirect ke `/dashboard`

### 4. Test Forgot Password

1. Klik "Login" > "Lupa password?"
2. Masukkan email
3. Cek Mailtrap untuk email reset password
4. Klik link reset di email
5. Masukkan password baru
6. Login dengan password baru

---

## Prisma Commands

### View Database in Browser (Prisma Studio)
```bash
npx prisma studio
```
Akan buka GUI di http://localhost:5555 untuk lihat dan edit data.

### Reset Database (DANGER!)
```bash
npx prisma migrate reset
```
Akan hapus semua data dan re-run migrations.

### Create New Migration
Setelah ubah schema.prisma:
```bash
npx prisma migrate dev --name your_migration_name
```

### Push Schema Changes (tanpa migration)
```bash
npx prisma db push
```
Gunakan untuk prototyping cepat, tidak untuk production.

---

## Troubleshooting

### Error: "PrismaClient is not configured to run in this browser"
**Solution:** Prisma Client hanya bisa dipanggil di server-side. Pastikan:
- API routes menggunakan `prisma` dari `@/lib/prisma`
- Components yang call database adalah Server Components, bukan Client Components

### Error: "next-auth session is null"
**Solution:**
1. Pastikan SessionProvider wraps aplikasi di `layout.tsx`
2. Cek NEXTAUTH_SECRET sudah di-set di `.env`
3. Clear cookies browser dan coba login lagi

### Error: "Failed to send email"
**Solution:**
1. Cek SMTP credentials di Mailtrap sudah benar
2. Pastikan `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` sudah diisi
3. Cek Mailtrap inbox tidak full (free tier ada limit)

### Error: "reCAPTCHA verification failed"
**Solution:**
1. Pastikan `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` dan `RECAPTCHA_SECRET_KEY` sudah benar
2. Cek domain `localhost` sudah ditambahkan di Google reCAPTCHA admin
3. Untuk v3, pastikan minimal score di `src/lib/recaptcha.ts` tidak terlalu tinggi (default 0.5)

### Error: "Database connection failed"
**Solution:**
1. Pastikan PostgreSQL service sudah running:
   ```bash
   # MacOS
   brew services list

   # Ubuntu/Debian
   sudo systemctl status postgresql
   ```
2. Test connection dengan psql:
   ```bash
   psql postgresql://tetakas_user:your_password@localhost:5432/tetakas_db
   ```
3. Cek DATABASE_URL format benar

### Error: "Migration failed"
**Solution:**
1. Pastikan database kosong atau reset dulu:
   ```bash
   npx prisma migrate reset
   ```
2. Jika ada conflict, drop database dan buat ulang:
   ```sql
   DROP DATABASE tetakas_db;
   CREATE DATABASE tetakas_db;
   ```

---

## File Structure

```
tetakas.com/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts
│   │   │   │   ├── register/route.ts
│   │   │   │   ├── verify-email/route.ts
│   │   │   │   ├── forgot-password/route.ts
│   │   │   │   └── reset-password/route.ts
│   │   │   └── outlets/
│   │   │       └── setup/route.ts
│   │   ├── auth/
│   │   │   ├── verify-email/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── setup/
│   │   │   └── warung/page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   ├── auth/
│   │   │   └── auth-modal.tsx
│   │   ├── providers/
│   │   │   ├── session-provider.tsx
│   │   │   └── recaptcha-provider.tsx
│   │   └── ui/               # shadcn components
│   ├── lib/
│   │   ├── prisma.ts         # Prisma client instance
│   │   ├── auth.ts           # Auth utilities
│   │   ├── email.ts          # Email functions
│   │   ├── rate-limit.ts     # Rate limiting
│   │   ├── recaptcha.ts      # reCAPTCHA verification
│   │   └── validations/
│   │       └── auth.ts       # Zod schemas
│   ├── types/
│   │   └── next-auth.d.ts    # NextAuth types
│   ├── auth.config.ts        # NextAuth config
│   └── auth.ts               # NextAuth handlers
├── .env                      # Environment variables
├── .env.example              # Environment template
├── CLAUDE.md                 # Claude AI instructions
└── SETUP_GUIDE.md           # This file
```

---

## Next Steps

Setelah authentication system running:

1. **Implementasi IndexedDB** untuk offline session
2. **Build POS (Point of Sale)** interface
3. **Manajemen Produk & Kategori**
4. **Inventory Tracking**
5. **Laporan & Analytics**
6. **PWA Setup** untuk offline-first functionality
7. **Sync mechanism** untuk offline ke online

---

## Support

Jika ada pertanyaan atau masalah:
- Email: support@tetakas.com
- GitHub Issues: [github.com/yourusername/tetakas.com/issues](https://github.com/yourusername/tetakas.com/issues)

---

**Happy Coding! 🚀**
