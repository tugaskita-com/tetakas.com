import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validations/auth';
import { prisma } from '@/lib/prisma';
import { hashPassword, generateToken } from '@/lib/auth';
import { sendVerificationEmail } from '@/lib/email';
import { rateLimit, getClientIp, rateLimitPresets } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = getClientIp(request.headers);

    // Rate limiting: 3 registration attempts per 15 minutes
    const rateLimitResult = rateLimit(`register:${clientIp}`, rateLimitPresets.register);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: 'Terlalu banyak percobaan. Silakan coba lagi nanti.',
          resetTime: rateLimitResult.reset,
        },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedFields = registerSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { error: 'Data tidak valid', details: validatedFields.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, password, phone } = validatedFields.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate verification token
    const verificationToken = generateToken();

    // Create user (inactive until email verified)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || '',
        verificationToken,
        role: 'OUTLET_OWNER', // Default role untuk user baru
        active: false, // Will be activated after email verification
      },
    });

    // Send verification email
    await sendVerificationEmail(email, verificationToken, name);

    return NextResponse.json(
      {
        success: true,
        message: 'Registrasi berhasil! Silakan cek email Anda untuk verifikasi.',
        userId: user.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat registrasi. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
