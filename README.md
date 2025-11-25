# 📱 TetaKas - Sistem POS Offline-First untuk Warung Indonesia

TetaKas adalah sistem Point of Sale (POS) yang dirancang khusus untuk warung kecil di Indonesia dengan fitur **offline-first**, inventory management, dan subscription model yang terjangkau.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14.2.33-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-6.18.0-2D3748)

---

## 🚀 Tech Stack

### Backend
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 6.18.0
- **Runtime**: Node.js 18+
- **API**: Next.js API Routes (App Router)

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript 5
- **State Management**: NextAuth v5 sessions
- **Form Management**: React Hook Form + Zod validation
- **UI Library**: Custom components with Radix UI primitives
- **Styling**: Tailwind CSS
- **Offline Storage**: IndexedDB (Dexie.js)
- **Animations**: Framer Motion

### Services
- **Email**: Mailtrap.io (development)
- **Authentication**: NextAuth v5 (Credentials provider)
- **File Storage**: Base64 (images compressed with browser-image-compression)

---

## ✨ Features

### ✅ Implemented
- ✅ User registration dengan email verification
- ✅ Auto-activate user setelah email verifikasi
- ✅ 5-step outlet setup wizard dengan stepper UI
- ✅ Default categories seeder (8 kategori)
- ✅ Offline-first architecture dengan IndexedDB
- ✅ Sync queue mechanism untuk offline sync
- ✅ Image compression (max 500KB)
- ✅ Trial subscription system (7 hari)
- ✅ Interactive tutorial dengan Driver.js
- ✅ Rate limiting untuk security

### 🚧 In Progress
- POS Kasir interface
- Menu management (CRUD)
- Inventory tracking
- Transaction reports
- Stock opname

### 📋 Planned
- Subscription payment gateway integration
- Multi-outlet support (Premium plan)
- HRIS Lite features
- Advanced analytics & reports
- API access untuk integrasi
- Mobile app (React Native)

---

## 🏗️ Project Structure

```
tetakas.com/
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── migrations/             # Migration history
│   └── seed.ts                 # Default categories seeder
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Auth pages (login, register, etc)
│   │   ├── api/                # API routes
│   │   │   ├── auth/           # Auth endpoints
│   │   │   └── outlets/        # Outlet management endpoints
│   │   ├── onboarding/         # Onboarding wizard
│   │   │   └── setup-outlet/   # 5-step outlet setup
│   │   └── dashboard/          # Main dashboard
│   ├── components/             # Reusable components
│   │   ├── ui/                 # UI primitives (Button, Input, etc)
│   │   ├── auth/               # Auth-related components
│   │   ├── layout/             # Layout components
│   │   └── Tutorial.tsx        # Driver.js tutorial component
│   ├── lib/
│   │   ├── db/                 # IndexedDB schema & sync
│   │   │   ├── schema.ts       # Dexie database schema
│   │   │   ├── sync.ts         # Sync queue manager
│   │   │   └── index.ts        # Exports
│   │   ├── validations/        # Zod schemas
│   │   ├── auth.ts             # Auth utilities (bcrypt, JWT)
│   │   ├── email.ts            # Email service (Nodemailer)
│   │   ├── prisma.ts           # Prisma client singleton
│   │   ├── rate-limit.ts       # Rate limiting
│   │   └── utils.ts            # Helper functions
│   ├── hooks/                  # Custom React hooks
│   └── types/                  # TypeScript type definitions
├── docs/                       # Documentation
│   ├── features/               # Feature specifications
│   ├── api/                    # API documentation
│   └── architecture/           # Architecture diagrams
└── public/                     # Static assets
```

---

## 🔧 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn or pnpm

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd tetakas.com
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Environment Variables
```bash
cp .env.example .env
```

Edit `.env` dengan credentials yang sesuai:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/tetakas_db?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-super-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# Email (Mailtrap for development)
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_PORT="2525"
SMTP_USER="your-mailtrap-username"
SMTP_PASSWORD="your-mailtrap-password"
SMTP_FROM="noreply@tetakas.com"
SMTP_FROM_NAME="Tetakas.com"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: Setup Database
```bash
# Run migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Seed default categories (optional)
npx prisma db seed
```

### Step 5: Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app!

---

## 📖 Database Schema

### Core Tables
- **outlets** - Informasi warung (nama, alamat, jam operasional)
- **users** - User management (owner, cashier)
- **user_sessions** - Session tracking untuk multi-device
- **categories** - Kategori menu (8 default categories)
- **menu_items** - Menu makanan/minuman
- **transactions** - Transaksi penjualan
- **transaction_items** - Detail item per transaksi
- **stock_movements** - Riwayat pergerakan stok
- **subscriptions** - Subscription management
- **sync_queue** - Queue untuk offline sync

### Enums
```prisma
enum UserRole {
  SUPER_ADMIN
  OUTLET_OWNER
  CASHIER
}

enum OutletType {
  WARTEG
  RM_PADANG
  CAFE
  RUMAH_MAKAN
  KEDAI_KOPI
  OTHER
}

enum SubscriptionTier {
  BASIC    // Rp 150k/bulan
  BUSINESS // Rp 250k/bulan
  PREMIUM  // Rp 400k/bulan
}

enum SubscriptionStatus {
  ACTIVE
  EXPIRED
  CANCELLED
  TRIAL
}
```

---

## 🎯 Onboarding Flow

### 1. Registration
- User input: name, email, password, phone
- Password validation: min 8 char, uppercase, lowercase, number
- User created with `active: false`
- Verification token generated
- Email sent via Mailtrap

### 2. Email Verification
- User klik link di email
- Token verified
- User activated (`active: true`, `emailVerified: NOW()`)
- Redirect to login with success message

### 3. Login
- NextAuth Credentials provider
- Check email verified
- Check user active
- Create session (JWT, 30 days expiry)
- Redirect to setup wizard if no outlet

### 4. Setup Outlet Wizard (5 Steps)
1. **Basic Info**: Nama warung, jenis warung (pilih dari 6 tipe)
2. **Address**: Alamat lengkap, kota, provinsi, kode pos, telepon, email
3. **Operating Hours**: Jam buka/tutup, hari operasional
4. **Logo**: Upload logo (optional, auto-compressed max 500KB)
5. **Confirmation**: Review data sebelum submit

**What happens on submit:**
- Create outlet record
- Link user to outlet (`user.outletId = outlet.id`)
- Seed 8 default categories
- Create 7-day trial subscription
- Redirect to dashboard

### 5. Tutorial
- Driver.js interactive tutorial (10 steps)
- Intro to POS, Menu, Reports, Settings
- Explain offline mode
- Can be replayed anytime

---

## 🔐 Authentication & Security

### Password Security
- Bcrypt hashing (10 rounds)
- Min 8 characters with uppercase, lowercase, number

### Rate Limiting
- Registration: 3 attempts / 15 minutes
- Login: 5 attempts / 15 minutes (planned)
- Password reset: 3 attempts / hour (planned)

### Session Management
- NextAuth v5 with JWT strategy
- Session expires: 30 days
- Multi-device support via `user_sessions` table

### Email Verification
- Required before login
- Token expires: 24 hours (planned)
- Can resend verification email

---

## 💾 Offline-First Architecture

### IndexedDB Schema (Dexie)
Mirrors PostgreSQL schema untuk offline capability:
- users
- outlets
- categories
- menuItems
- transactions
- transactionItems
- stockMovements
- imageBlobs (untuk logo/images)
- syncQueue

### Sync Strategy
1. **Write operations** → Simpan ke IndexedDB + add to sync queue
2. **Sync queue** → Background sync saat online
3. **Conflict resolution** → Server wins (for MVP)
4. **Retry mechanism** → Max 3 retries dengan exponential backoff

### Auto-sync
- Interval: 60 detik (configurable)
- Triggered on:
  - Network reconnect
  - App foreground
  - Manual sync button

---

## 📊 Subscription Plans

| Plan | Price | Outlets | Menu Items | Users | Reports | Support |
|------|-------|---------|------------|-------|---------|---------|
| **Trial** | Gratis (7 hari) | 1 | Unlimited | 1 | Basic | Email |
| **Basic** | Rp 150k/bulan | 1 | Unlimited | 2 | Standard | Email |
| **Business** | Rp 250k/bulan | 3 | Unlimited | 5 | Advanced | Email + WA |
| **Premium** | Rp 400k/bulan | 10 | Unlimited | 15 | Premium | Priority |

---

## 🧪 Testing

### Manual Testing Checklist
```bash
# 1. Registration Flow
- [ ] Register dengan email valid
- [ ] Cek email di Mailtrap
- [ ] Klik link verifikasi
- [ ] Login dengan credentials

# 2. Outlet Setup
- [ ] Complete 5-step wizard
- [ ] Check default categories created (8 items)
- [ ] Check trial subscription created

# 3. Offline Mode
- [ ] Create transaction offline
- [ ] Check sync queue
- [ ] Go online
- [ ] Verify auto-sync

# 4. Tutorial
- [ ] Complete tutorial
- [ ] Replay tutorial from settings
```

---

## 📝 API Documentation

### Authentication

#### POST /api/auth/register
Register user baru.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "confirmPassword": "Password123",
  "phone": "08123456789"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registrasi berhasil! Silakan cek email Anda untuk verifikasi.",
  "userId": "uuid"
}
```

#### POST /api/auth/verify-email
Verify email dengan token.

**Request:**
```json
{
  "token": "verification-token-from-email"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email berhasil diverifikasi! Silakan login untuk melanjutkan setup warung Anda.",
  "redirectTo": "/"
}
```

### Outlet Management

#### POST /api/outlets/setup
Create outlet baru dengan default categories & trial subscription.

**Request:**
```json
{
  "name": "Warteg Bu Tini",
  "type": "WARTEG",
  "address": "Jl. Contoh No. 123",
  "city": "Jakarta",
  "province": "DKI Jakarta",
  "postalCode": "12345",
  "phone": "08123456789",
  "email": "warteg@example.com",
  "operatingHours": {
    "open": "08:00",
    "close": "20:00",
    "days": [1, 2, 3, 4, 5, 6]
  },
  "logoUrl": "base64-encoded-image"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Warung berhasil dibuat! 8 kategori default telah ditambahkan.",
  "outlet": { ... }
}
```

---

## 🚀 Deployment

### Production Checklist
- [ ] Update `NEXTAUTH_SECRET` dengan random string
- [ ] Update `NEXT_PUBLIC_APP_URL` ke production URL
- [ ] Setup production database (Supabase/Neon/Railway)
- [ ] Setup production email service (SendGrid/Resend)
- [ ] Setup file storage (S3/Cloudflare R2) untuk logo
- [ ] Enable HTTPS
- [ ] Setup monitoring (Sentry)
- [ ] Setup analytics
- [ ] Test payment gateway

### Deployment Platforms
- **Recommended**: Vercel (optimized for Next.js)
- **Alternative**: Railway, Fly.io, DigitalOcean

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Team

- **Developer**: Rakha Bagus (Bagusakti)
- **Organization**: [Your Company]

---

## 📞 Support

- **Email**: support@tetakas.com
- **WhatsApp**: [Support number]
- **Documentation**: [Link to docs]
- **GitHub Issues**: [Link to issues]

---

## 🙏 Acknowledgments

- Next.js team untuk framework yang luar biasa
- Prisma team untuk ORM yang mudah digunakan
- Vercel untuk hosting
- Shadcn/ui untuk inspirasi UI components
- Driver.js untuk tutorial system
- Dexie.js untuk IndexedDB wrapper

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth Documentation](https://next-auth.js.org)
- [Dexie.js Documentation](https://dexie.org)
- [Driver.js Documentation](https://driverjs.com)

---

**Made with ❤️ for Indonesian warung owners**
