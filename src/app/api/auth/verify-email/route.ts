import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendWelcomeEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { error: 'Token tidak valid' },
        { status: 400 }
      );
    }

    // Find user with this verification token
    const user = await prisma.user.findUnique({
      where: { verificationToken: token },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Token tidak valid atau sudah kadaluarsa' },
        { status: 400 }
      );
    }

    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: 'Email sudah diverifikasi sebelumnya' },
        { status: 400 }
      );
    }

    // Update user - mark as verified, activate, and remove verification token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verificationToken: null,
        active: true, // Activate user after email verification
      },
    });

    // Send welcome email
    await sendWelcomeEmail(user.email, user.name);

    return NextResponse.json({
      success: true,
      message: 'Email berhasil diverifikasi! Silakan login untuk melanjutkan setup warung Anda.',
      redirectTo: '/', // Redirect to login page
    });
  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat verifikasi email' },
      { status: 500 }
    );
  }
}

// Resend verification email
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Email tidak valid' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: 'Email sudah diverifikasi' },
        { status: 400 }
      );
    }

    // If no verification token, generate new one
    if (!user.verificationToken) {
      const { generateToken } = await import('@/lib/auth');
      const newToken = generateToken();

      await prisma.user.update({
        where: { id: user.id },
        data: { verificationToken: newToken },
      });

      const { sendVerificationEmail } = await import('@/lib/email');
      await sendVerificationEmail(user.email, newToken, user.name);
    } else {
      const { sendVerificationEmail } = await import('@/lib/email');
      await sendVerificationEmail(user.email, user.verificationToken, user.name);
    }

    return NextResponse.json({
      success: true,
      message: 'Email verifikasi telah dikirim ulang',
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengirim ulang email' },
      { status: 500 }
    );
  }
}
