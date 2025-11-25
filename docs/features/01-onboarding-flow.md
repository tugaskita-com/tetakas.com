# 📱 Onboarding Flow - TetaKas

## Overview
Complete user onboarding process dari registrasi sampai siap pakai POS dengan tutorial interaktif.

---

## Flow Diagram

```mermaid
graph TD
    A[User buka website] --> B[Klik Register]
    B --> C[Isi form registrasi]
    C --> D{Validasi form}
    D -->|Invalid| C
    D -->|Valid| E[Create user inactive]
    E --> F[Generate verification token]
    F --> G[Send email via Mailtrap]
    G --> H[User cek email]
    H --> I[Klik link verifikasi]
    I --> J{Verify token}
    J -->|Invalid| K[Error: Token invalid]
    J -->|Valid| L[Activate user]
    L --> M[Redirect to login]
    M --> N[User login]
    N --> O{Has outlet?}
    O -->|No| P[Redirect to Setup Wizard]
    O -->|Yes| Q[Redirect to Dashboard]
    P --> R[Step 1: Basic Info]
    R --> S[Step 2: Address]
    S --> T[Step 3: Operating Hours]
    T --> U[Step 4: Logo Upload]
    U --> V[Step 5: Confirmation]
    V --> W[Create outlet + categories + subscription]
    W --> Q
    Q --> X[Launch Tutorial]
    X --> Y[Tutorial complete]
    Y --> Z[Ready to use!]
```

---

## Detailed Steps

### 1. Registration

**Endpoint**: `POST /api/auth/register`

**User Input Fields:**
- Name (min 2 chars, max 100 chars)
- Email (valid email format)
- Password (min 8 chars, must have uppercase, lowercase, number)
- Confirm Password (must match)
- Phone (10-15 digits, optional)

**Validation:**
```typescript
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Must have uppercase')
    .regex(/[a-z]/, 'Must have lowercase')
    .regex(/[0-9]/, 'Must have number'),
  confirmPassword: z.string(),
  phone: z.string().optional()
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords must match',
  path: ['confirmPassword'],
});
```

**Backend Process:**
1. Validate input dengan Zod schema
2. Check if email already exists
3. Hash password dengan bcrypt (10 rounds)
4. Generate random verification token (crypto.randomBytes)
5. Create user dengan `active: false`
6. Send verification email via Nodemailer + Mailtrap
7. Return success message

**Database Changes:**
```sql
INSERT INTO users (
  id, name, email, password, phone,
  role, active, verification_token
) VALUES (
  uuid_generate_v4(), 'John Doe', 'john@example.com',
  '$2a$10$...', '08123456789',
  'OUTLET_OWNER', false, 'abc123...'
);
```

**Email Template:**
- Subject: "Verifikasi Email Anda - Tetakas.com"
- Button CTA: "Verifikasi Email"
- Link format: `https://tetakas.com/api/auth/verify-email?token={token}`
- Expiry note: "Link berlaku 24 jam"

---

### 2. Email Verification

**Endpoint**: `POST /api/auth/verify-email`

**Process:**
1. User klik link di email → GET dengan token query param
2. Find user by `verificationToken`
3. Check if already verified
4. Update user:
   - `emailVerified = NOW()`
   - `active = true`
   - `verificationToken = null`
5. Send welcome email
6. Return success with redirect instruction

**Database Changes:**
```sql
UPDATE users
SET
  email_verified = NOW(),
  active = true,
  verification_token = NULL
WHERE verification_token = 'abc123...';
```

**Welcome Email:**
- Subject: "Selamat Datang di Tetakas.com!"
- Content: Next steps (setup outlet, add menu, start selling)
- CTA: "Mulai Sekarang" → redirect to login

---

### 3. Auto-Login & Redirect

**NextAuth Flow:**
1. After verification, user redirected to login page
2. User enter email + password
3. NextAuth Credentials provider validates:
   - Email exists
   - Email verified (check `emailVerified`)
   - User active (check `active`)
   - Password matches (bcrypt.compare)
4. Generate JWT session (30 days expiry)
5. Store session in `user_sessions` table
6. Check if user has outlet:
   - If no outlet → redirect to `/onboarding/setup-outlet`
   - If has outlet → redirect to `/dashboard`

**Session Data:**
```typescript
{
  user: {
    id: 'uuid',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'OUTLET_OWNER',
    outletId: null, // or uuid if has outlet
  },
  expires: '2025-12-31T23:59:59.999Z'
}
```

---

### 4. Setup Outlet Wizard (5 Steps)

**Route**: `/onboarding/setup-outlet`

**Component**: Multi-step form dengan stepper UI

#### Step 1: Basic Info
**Fields:**
- Nama Warung (required, 3-100 chars)
- Jenis Warung (required, enum selection):
  - 🍛 Warteg
  - 🌶️ Rumah Makan Padang
  - ☕ Cafe
  - 🍽️ Rumah Makan
  - ☕ Kedai Kopi
  - 🏪 Lainnya

**UI**: Button grid dengan icon & label

#### Step 2: Address
**Fields:**
- Alamat (optional, min 10 chars)
- Kota (optional, min 3 chars)
- Provinsi (optional, min 3 chars)
- Kode Pos (optional, 5 digits)
- No. Telepon (optional, 10-12 digits, format: 08xxx)
- Email (optional, valid email)

**Validation**: All optional, tetapi jika diisi harus valid

#### Step 3: Operating Hours
**Fields:**
- Jam Buka (required, format HH:MM)
- Jam Tutup (required, format HH:MM)
- Hari Operasional (required, min 1 day):
  - Checkbox/toggle untuk setiap hari
  - Default: Monday - Saturday

**UI**:
- Time picker untuk jam
- Toggle buttons untuk hari (Min, Sen, Sel, Rab, Kam, Jum, Sab)

#### Step 4: Logo Upload
**Fields:**
- Logo (optional, image file)

**Process:**
1. User pilih image file (PNG/JPG)
2. Client-side compression dengan `browser-image-compression`:
   - maxSizeMB: 0.5
   - maxWidthOrHeight: 512
   - useWebWorker: true
3. Convert to base64
4. Preview image
5. Save base64 string to form state

**UI**:
- Drag & drop zone atau click to upload
- Image preview dengan delete button
- File size indicator
- Compression progress bar (optional)

#### Step 5: Confirmation
**Display:**
- Review semua data yang diinput
- Editable (dengan tombol "Edit" per section)
- Info: "Anda akan mendapat 8 kategori default dan trial 7 hari"

**UI**: Card dengan summary data + Submit button

---

### 5. Submit Outlet Setup

**Endpoint**: `POST /api/outlets/setup`

**Backend Process (Transaction):**

```typescript
await prisma.$transaction(async (tx) => {
  // 1. Create outlet
  const outlet = await tx.outlet.create({
    data: {
      name, type, address, city, province,
      postalCode, phone, email, operatingHours,
      logoUrl,
      settings: {
        tutorialCompleted: false,
        currency: 'IDR',
        timezone: 'Asia/Jakarta',
      }
    }
  });

  // 2. Seed 8 default categories
  await tx.category.createMany({
    data: [
      { outletId: outlet.id, name: 'Makanan Berat', icon: '🍛', orderIndex: 1 },
      { outletId: outlet.id, name: 'Makanan Ringan', icon: '🍪', orderIndex: 2 },
      { outletId: outlet.id, name: 'Minuman Panas', icon: '☕', orderIndex: 3 },
      { outletId: outlet.id, name: 'Minuman Dingin', icon: '🥤', orderIndex: 4 },
      { outletId: outlet.id, name: 'Lauk Pauk', icon: '🍗', orderIndex: 5 },
      { outletId: outlet.id, name: 'Sayuran', icon: '🥗', orderIndex: 6 },
      { outletId: outlet.id, name: 'Sambal & Pelengkap', icon: '🌶️', orderIndex: 7 },
      { outletId: outlet.id, name: 'Lain-lain', icon: '📦', orderIndex: 8 },
    ]
  });

  // 3. Update user.outletId
  await tx.user.update({
    where: { id: userId },
    data: { outletId: outlet.id }
  });

  // 4. Create trial subscription
  await tx.subscription.create({
    data: {
      outletId: outlet.id,
      tier: 'BASIC',
      status: 'TRIAL',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
      price: 0,
      notes: 'Trial subscription - 7 days'
    }
  });
});
```

**Success Response:**
```json
{
  "success": true,
  "message": "Warung berhasil dibuat! 8 kategori default telah ditambahkan.",
  "outlet": { "id": "uuid", "name": "Warteg Bu Tini", ... }
}
```

**Redirect**: `/dashboard` (dengan tutorial auto-start)

---

### 6. Interactive Tutorial

**Component**: `Tutorial` component dengan Driver.js

**Trigger**: Auto-start setelah pertama kali masuk dashboard

**Steps (10 total):**

1. **Welcome**: "Selamat datang! Mari kita lihat fitur-fitur TetaKas"
2. **Navigation Menu**: "Gunakan menu ini untuk berpindah halaman"
3. **POS Button**: "Fitur utama untuk mencatat transaksi"
4. **Menu Management**: "Kelola menu makanan/minuman di sini"
5. **Inventory**: "Pantau stok barang"
6. **Reports**: "Lihat laporan penjualan"
7. **Settings**: "Ubah pengaturan warung & user"
8. **Offline Indicator**: "TetaKas bisa bekerja offline!"
9. **Subscription Badge**: "Status trial subscription Anda"
10. **Tutorial Replay**: "Ulangi tutorial kapan saja dari sini"

**Implementation:**
```typescript
import { driver } from 'driver.js';

const driverObj = driver({
  showProgress: true,
  steps: DASHBOARD_TUTORIAL_STEPS,
  onDestroyStarted: () => {
    // Mark tutorial as completed
    updateUserSettings({ tutorialCompleted: true });
    driverObj.destroy();
  },
});

driverObj.drive();
```

**After Completion:**
- Update `outlets.settings.tutorialCompleted = true`
- Show success toast: "Tutorial selesai! Anda siap menggunakan TetaKas 🎉"
- User can replay tutorial dari Settings > Ulangi Tutorial

---

## Success Criteria

After completing onboarding, user harus bisa:

✅ Login ke dashboard
✅ Melihat nama warung di header
✅ Melihat 8 kategori default di menu management
✅ Melihat trial subscription status (7 hari)
✅ Mengakses semua menu navigasi
✅ Membuat transaksi POS (ready to use)

---

## Error Scenarios

### Registration Errors
- **Email sudah terdaftar**: Return 409 Conflict
- **Password lemah**: Return 400 dengan detail error
- **Rate limit exceeded**: Return 429 Too Many Requests

### Verification Errors
- **Token tidak valid**: Return 400 "Token tidak valid atau sudah kadaluarsa"
- **Email sudah verified**: Return 400 "Email sudah diverifikasi sebelumnya"

### Login Errors
- **Email not verified**: Throw error "Email belum diverifikasi"
- **User not active**: Throw error "Akun dinonaktifkan"
- **Wrong password**: Return null (NextAuth standard)

### Setup Outlet Errors
- **User already has outlet**: Return 400 "User sudah memiliki warung"
- **Validation failed**: Return 400 dengan field errors
- **Database error**: Return 500 "Terjadi kesalahan saat setup warung"

---

## Testing Checklist

### Manual Testing
- [ ] Register dengan email valid → email diterima di Mailtrap
- [ ] Register dengan email duplicate → error 409
- [ ] Register dengan password lemah → validation error
- [ ] Verify email dengan token valid → user activated
- [ ] Verify email dengan token invalid → error 400
- [ ] Login sebelum verify → error "Email belum diverifikasi"
- [ ] Login setelah verify → success, redirect ke wizard
- [ ] Complete wizard step by step → validasi setiap step
- [ ] Submit wizard → outlet created, 8 categories seeded
- [ ] Check trial subscription created (7 days)
- [ ] Dashboard loaded → tutorial auto-start
- [ ] Complete tutorial → mark as completed
- [ ] Replay tutorial dari settings → tutorial restart

### Automated Testing (Planned)
```typescript
// E2E tests dengan Playwright/Cypress
describe('Onboarding Flow', () => {
  it('should complete full onboarding', async () => {
    // 1. Register
    await page.goto('/register');
    await fillRegistrationForm();
    await expect(page).toHaveText('Cek email untuk verifikasi');

    // 2. Verify email (mock Mailtrap)
    const verificationLink = await getVerificationLink();
    await page.goto(verificationLink);
    await expect(page).toHaveText('Email berhasil diverifikasi');

    // 3. Login
    await page.goto('/');
    await fillLoginForm();
    await expect(page).toHaveURL('/onboarding/setup-outlet');

    // 4. Setup wizard
    await completeSetupWizard();
    await expect(page).toHaveURL('/dashboard');

    // 5. Tutorial
    await expect(page).toHaveSelector('.driver-popover');
    await completeTutorial();
    await expect(page).not.toHaveSelector('.driver-popover');
  });
});
```

---

## Performance Metrics

### Target Response Times
- Registration: < 1s (excluding email send)
- Email verification: < 500ms
- Login: < 800ms
- Wizard submit: < 2s (creating outlet + categories + subscription)
- Tutorial load: < 200ms

### Database Queries Optimization
- Use Prisma transactions untuk atomic operations
- Index pada `users.email`, `users.verificationToken`
- Batch insert untuk categories (`createMany`)

---

## Future Improvements

1. **Token Expiry**: Add expiration untuk verification token (24 jam)
2. **Resend Email**: Button untuk resend verification jika expired
3. **Social Login**: Google/Facebook OAuth integration
4. **Progressive Disclosure**: Simplify wizard to 3 steps untuk faster onboarding
5. **Smart Defaults**: Auto-detect location dari IP untuk province/city
6. **Template Selection**: Pilih template sesuai jenis warung (preset categories)
7. **Video Tutorial**: Embed video selain text-based Driver.js tutorial
8. **Analytics**: Track conversion rate per step (where users drop off)

---

**Last Updated**: 2025-11-16
**Author**: Rakha Bagus (Bagusakti)
