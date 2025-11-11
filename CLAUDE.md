# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Tetakas.com is a comprehensive POS (Point of Sale) and inventory management system built for small businesses (warteg, rumah makan, kafe, etc.) in Indonesia. The application features:
- **Offline-first PWA** architecture
- **Authentication system** with email verification
- **Multi-outlet management**
- **Real-time inventory tracking**
- Built with Next.js 14 App Router, TypeScript, Tailwind CSS, and PostgreSQL

## Development Commands

### Running the Development Server
```bash
npm run dev
```
The application will be available at http://localhost:3000

### Building for Production
```bash
npm build
```

### Starting Production Server
```bash
npm start
```

### Linting
```bash
npm run lint
```

## Project Structure

### App Router Architecture
This project uses Next.js 14's App Router (not Pages Router). All routes are defined in the `src/app` directory:
- `src/app/layout.tsx` - Root layout component with metadata and font configuration
- `src/app/page.tsx` - Home page component
- `src/app/globals.css` - Global styles with Tailwind directives

### Import Aliases
TypeScript is configured with path aliases:
- `@/*` maps to `./src/*`
- Use this alias when importing from the src directory (e.g., `import Component from '@/components/MyComponent'`)

### Styling
- Tailwind CSS is configured and ready to use
- Global styles are in `src/app/globals.css`
- Tailwind config is in `tailwind.config.ts` with content paths for pages, components, and app directories
- Custom CSS variables for theme colors: `--background` and `--foreground`

### Fonts
The project uses local fonts (Geist Sans and Geist Mono) loaded via Next.js's `next/font/local`:
- Font files are in `src/app/fonts/`
- Configured in `src/app/layout.tsx` with CSS variables `--font-geist-sans` and `--font-geist-mono`

## TypeScript Configuration

- Strict mode is enabled
- Module resolution uses "bundler" strategy
- JSX is preserved (transformed by Next.js)
- Incremental compilation is enabled for faster builds

## Key Next.js Patterns

### Creating New Pages
Add new route segments by creating directories in `src/app/` with a `page.tsx` file. For example:
- `src/app/about/page.tsx` creates `/about` route
- `src/app/blog/[slug]/page.tsx` creates dynamic `/blog/[slug]` route

### Layouts
Each route segment can have its own layout by adding a `layout.tsx` file. Layouts wrap their children and persist across navigations.

### Server vs Client Components
By default, all components in the App Router are Server Components. To create a Client Component, add `'use client'` directive at the top of the file.

---

## Authentication System

### Tech Stack
- **NextAuth.js v5 (Auth.js)** - Authentication framework
- **Prisma** - ORM for PostgreSQL database
- **Bcrypt** - Password hashing
- **Zod** - Schema validation
- **Nodemailer** - Email sending (Mailtrap for dev)
- **Google reCAPTCHA v3** - Bot protection
- **React Hook Form** - Form management
- **shadcn/ui** - UI components

### Authentication Flow

#### 1. Registration
- User fills registration form (name, email, password, phone)
- reCAPTCHA v3 verification
- Password validation (min 8 chars, mixed case, number)
- Email uniqueness check
- Password hashed with bcrypt (10 rounds)
- Verification token generated and saved
- Email verification sent via Mailtrap
- User registered but email not verified yet

#### 2. Email Verification
- User clicks verification link in email
- Token validated against database
- User's `emailVerified` field updated to current date
- Welcome email sent
- User can now login

#### 3. Login
- User enters email and password
- reCAPTCHA v3 verification
- Rate limiting (5 attempts per minute)
- Email and password validated
- Check if email is verified
- Check if user is active
- JWT session created (30 days validity)
- Redirect to dashboard or setup warung

#### 4. Setup Warung (Onboarding)
- After first login, check if user has outlet
- If no outlet, redirect to `/setup/warung`
- User fills outlet info (name, type, address, etc.)
- Outlet created and linked to user
- Redirect to dashboard

#### 5. Forgot/Reset Password
- User requests password reset
- Rate limiting (3 attempts per hour)
- Reset token generated (valid 1 hour)
- Password reset email sent
- User clicks link and enters new password
- Password updated and tokens cleared

### API Routes

| Route | Method | Purpose | Rate Limit |
|-------|--------|---------|-----------|
| `/api/auth/register` | POST | Register new user | 3 per 15 min |
| `/api/auth/verify-email` | POST | Verify email token | None |
| `/api/auth/verify-email?email=` | GET | Resend verification | 5 per hour |
| `/api/auth/forgot-password` | POST | Request password reset | 3 per hour |
| `/api/auth/reset-password` | POST | Reset password with token | None |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handlers | 5 per min |
| `/api/outlets/setup` | POST | Create outlet for user | None |

### Database Schema (Prisma)

Key models for authentication:
```prisma
model User {
  id                String    @id @default(uuid())
  outletId          String?   @db.Uuid
  name              String
  email             String    @unique
  password          String
  role              UserRole  @default(CASHIER)
  phone             String?
  active            Boolean   @default(true)
  emailVerified     DateTime?
  verificationToken String?   @unique
  resetToken        String?   @unique
  resetTokenExpiry  DateTime?
  lastLogin         DateTime?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  outlet            Outlet?   @relation(fields: [outletId], references: [id])
  sessions          UserSession[]
  // ... other relations
}

model Outlet {
  id             String   @id @default(uuid())
  name           String
  type           String
  address        String?
  city           String?
  province       String?
  phone          String?
  operatingHours Json?
  logoUrl        String?
  settings       Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  users          User[]
  // ... other relations
}
```

### Important Files

**Authentication Core:**
- `src/auth.ts` - NextAuth configuration
- `src/auth.config.ts` - NextAuth providers & callbacks
- `src/lib/auth.ts` - Password hashing, token generation
- `src/lib/validations/auth.ts` - Zod schemas

**Email:**
- `src/lib/email.ts` - Email templates & sending

**Security:**
- `src/lib/rate-limit.ts` - In-memory rate limiter
- `src/lib/recaptcha.ts` - reCAPTCHA verification

**Components:**
- `src/components/auth/auth-modal.tsx` - Login/Register modal
- `src/components/providers/session-provider.tsx` - NextAuth session
- `src/components/providers/recaptcha-provider.tsx` - reCAPTCHA provider
- `src/components/Navigation.tsx` - Navbar with auth state

**Pages:**
- `src/app/auth/verify-email/page.tsx` - Email verification
- `src/app/auth/reset-password/page.tsx` - Password reset
- `src/app/dashboard/page.tsx` - Main dashboard
- `src/app/setup/warung/page.tsx` - Outlet onboarding

### Environment Variables Required

See `.env.example` for complete list. Critical ones:
```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"

# Email (Mailtrap)
SMTP_HOST="sandbox.smtp.mailtrap.io"
SMTP_USER="..."
SMTP_PASSWORD="..."

# reCAPTCHA
NEXT_PUBLIC_RECAPTCHA_SITE_KEY="..."
RECAPTCHA_SECRET_KEY="..."
```

### Setup Instructions

For detailed setup instructions, see **SETUP_GUIDE.md**

Quick start:
```bash
# 1. Install dependencies
npm install

# 2. Setup PostgreSQL database
createdb tetakas_db

# 3. Configure .env file
cp .env.example .env
# Edit .env with your credentials

# 4. Generate Prisma Client & Run Migrations
npx prisma generate
npx prisma migrate dev --name init

# 5. Start development server
npm run dev
```

### Testing

To test the authentication flow:
1. Open http://localhost:3000
2. Click "Coba Gratis" to register
3. Check Mailtrap inbox for verification email
4. Click verification link
5. Login with credentials
6. Setup warung
7. Access dashboard

### Common Issues & Solutions

See **Troubleshooting** section in SETUP_GUIDE.md

---

## Database Commands

### Prisma Commands
```bash
# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Push schema changes (no migration)
npx prisma db push

# View database in browser
npx prisma studio

# Reset database (DANGER!)
npx prisma migrate reset
```
