# ⚡ Quick Start Guide - TetaKas

Get up and running with TetaKas in 10 minutes!

---

## Prerequisites

Ensure you have these installed:
- ✅ Node.js 18+ ([Download](https://nodejs.org/))
- ✅ PostgreSQL 15+ ([Download](https://www.postgresql.org/download/))
- ✅ Git ([Download](https://git-scm.com/))
- ✅ Code Editor (VS Code recommended)

---

## Step 1: Clone & Install (2 minutes)

```bash
# Clone repository
git clone <repository-url>
cd tetakas.com

# Install dependencies
npm install
```

---

## Step 2: Database Setup (3 minutes)

### Create PostgreSQL Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE tetakas_db;

# Exit
\q
```

### Configure Environment

```bash
# Copy environment template
cp .env.example .env
```

Edit `.env` file:

```env
# Required: Database connection
DATABASE_URL="postgresql://postgres:your-password@localhost:5432/tetakas_db?schema=public"

# Required: NextAuth secret (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="your-random-32-char-string"
NEXTAUTH_URL="http://localhost:3000"

# Required: Mailtrap credentials (get from https://mailtrap.io)
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT="2525"
SMTP_USER="your-mailtrap-user"
SMTP_PASSWORD="your-mailtrap-password"
SMTP_FROM="noreply@tetakas.com"
SMTP_FROM_NAME="Tetakas.com"

# Required: App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Run Migrations

```bash
# Apply database migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# (Optional) Seed default categories for existing outlets
npx prisma db seed
```

---

## Step 3: Start Development Server (1 minute)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## Step 4: Test the Flow (4 minutes)

### 4.1 Register Account

1. Click **"Daftar"** button
2. Fill in:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `Password123` (must have uppercase, lowercase, number)
   - Phone: `08123456789`
3. Click **"Daftar Sekarang"**
4. See success message: "Cek email untuk verifikasi"

### 4.2 Verify Email

1. Go to **[Mailtrap Inbox](https://mailtrap.io/inboxes)**
2. Open latest email "Verifikasi Email Anda - Tetakas.com"
3. Click **"Verifikasi Email"** button
4. See success: "Email berhasil diverifikasi!"

### 4.3 Login

1. Click **"Kembali ke Halaman Utama"**
2. Login with:
   - Email: `test@example.com`
   - Password: `Password123`
3. Redirected to **Setup Warung Wizard**

### 4.4 Setup Outlet (5 Steps)

**Step 1: Basic Info**
- Nama Warung: `Warteg Testing`
- Jenis: Select `🍛 Warteg`
- Click **"Selanjutnya"**

**Step 2: Address**
- Alamat: `Jl. Testing No. 123`
- Kota: `Jakarta`
- Provinsi: `DKI Jakarta`
- Click **"Selanjutnya"**

**Step 3: Operating Hours**
- Jam Buka: `08:00`
- Jam Tutup: `20:00`
- Hari: Select Monday - Saturday
- Click **"Selanjutnya"**

**Step 4: Logo**
- Skip (click **"Selanjutnya"**)

**Step 5: Confirmation**
- Review data
- Click **"✓ Selesai"**

### 4.5 Dashboard & Tutorial

1. Dashboard loads automatically
2. Interactive tutorial starts (Driver.js)
3. Follow 10 steps tutorial
4. Click **"Selesai"** at the end
5. ✅ Ready to use!

---

## Verify Installation

Check if everything is working:

```bash
# 1. Database connection
npx prisma studio
# Opens Prisma Studio at http://localhost:5555
# You should see:
# - 1 user (test@example.com)
# - 1 outlet (Warteg Testing)
# - 8 categories (Makanan Berat, Makanan Ringan, etc)
# - 1 subscription (TRIAL status, 7 days)

# 2. IndexedDB (browser)
# Open browser DevTools > Application > IndexedDB > TetaKasDB
# Tables should be created (but empty for now)

# 3. Email service (Mailtrap)
# Check inbox at https://mailtrap.io/inboxes
# You should see 2 emails:
# - Verifikasi Email
# - Selamat Datang (Welcome email)
```

---

## Next Steps

Now that you're set up, explore these features:

1. **POS Kasir** - Create your first transaction
2. **Menu Management** - Add menu items to categories
3. **Inventory** - Track stock movements
4. **Reports** - View sales reports
5. **Settings** - Customize your outlet

---

## Common Issues & Solutions

### Issue: Database connection failed

**Error**: `P1001: Can't reach database server`

**Solution**:
```bash
# Check PostgreSQL is running
pg_ctl status

# Start PostgreSQL
pg_ctl start

# Verify connection
psql -U postgres -d tetakas_db -c "SELECT 1;"
```

### Issue: Prisma migration failed

**Error**: `Migration failed to apply cleanly`

**Solution**:
```bash
# Reset database (⚠️ deletes all data!)
npx prisma migrate reset

# Or manually fix
npx prisma migrate resolve --rolled-back 20251116132558_add_subscriptions_and_update_enums
npx prisma migrate deploy
```

### Issue: Email not sending

**Error**: `Failed to send email`

**Solution**:
1. Verify Mailtrap credentials in `.env`
2. Check SMTP settings at [Mailtrap](https://mailtrap.io/inboxes)
3. Test connection:
   ```bash
   curl -v smtp://sandbox.smtp.mailtrap.io:2525
   ```

### Issue: Next.js build error

**Error**: `Module not found: Can't resolve '@/...'`

**Solution**:
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run dev
```

### Issue: Port 3000 already in use

**Error**: `Port 3000 is already in use`

**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

---

## Development Tips

### Hot Reload Not Working?

Add to `next.config.mjs`:
```javascript
export default {
  webpack: (config) => {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };
    return config;
  },
};
```

### Faster Development

```bash
# Use turbo for faster builds
npm install -g turbo
turbo dev

# Or use pnpm (faster than npm)
pnpm install
pnpm dev
```

### Database GUI

Use Prisma Studio for easy database management:
```bash
npx prisma studio
```

Or use external tools:
- [TablePlus](https://tableplus.com/)
- [DBeaver](https://dbeaver.io/)
- [pgAdmin](https://www.pgadmin.org/)

---

## Production Deployment

Ready to deploy? Follow [DEPLOYMENT.md](./DEPLOYMENT.md) guide.

Quick checklist:
- [ ] Update `NEXTAUTH_SECRET` (generate new one!)
- [ ] Update `NEXT_PUBLIC_APP_URL`
- [ ] Setup production database (Supabase/Neon)
- [ ] Setup production email (SendGrid/Resend)
- [ ] Setup file storage (S3/Cloudflare R2)
- [ ] Enable HTTPS
- [ ] Setup monitoring (Sentry)

---

## Get Help

- 📖 [Full Documentation](./README.md)
- 🐛 [Report Issues](https://github.com/your-org/tetakas/issues)
- 💬 [Discussions](https://github.com/your-org/tetakas/discussions)
- 📧 Email: support@tetakas.com

---

**Happy Coding! 🚀**
