import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const outletSchema = z.object({
  name: z.string().min(3).max(100),
  type: z.enum(['WARTEG', 'RM_PADANG', 'CAFE', 'RUMAH_MAKAN', 'KEDAI_KOPI', 'OTHER']),
  description: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  operatingHours: z.object({
    open: z.string(),
    close: z.string(),
    days: z.array(z.number()),
  }).optional(),
  logoUrl: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user already has an outlet
    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { outlet: true },
    });

    if (existingUser?.outletId) {
      return NextResponse.json(
        { error: 'User sudah memiliki warung' },
        { status: 400 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    console.log('📦 Received body:', JSON.stringify(body, null, 2));

    const validatedData = outletSchema.safeParse(body);

    if (!validatedData.success) {
      console.error('❌ Validation failed:', validatedData.error);
      return NextResponse.json(
        {
          error: 'Data tidak valid',
          details: validatedData.error.flatten().fieldErrors,
          raw: validatedData.error.issues
        },
        { status: 400 }
      );
    }

    const { name, type, address, city, province, postalCode, phone, email, operatingHours, logoUrl } = validatedData.data;

    // Default categories to seed
    const DEFAULT_CATEGORIES = [
      { name: 'Makanan Berat', icon: '🍛', orderIndex: 1 },
      { name: 'Makanan Ringan', icon: '🍪', orderIndex: 2 },
      { name: 'Minuman Panas', icon: '☕', orderIndex: 3 },
      { name: 'Minuman Dingin', icon: '🥤', orderIndex: 4 },
      { name: 'Lauk Pauk', icon: '🍗', orderIndex: 5 },
      { name: 'Sayuran', icon: '🥗', orderIndex: 6 },
      { name: 'Sambal & Pelengkap', icon: '🌶️', orderIndex: 7 },
      { name: 'Lain-lain', icon: '📦', orderIndex: 8 },
    ];

    // Create outlet with transaction (outlet + categories + user update)
    const outlet = await prisma.$transaction(async (tx) => {
      // Create outlet
      const newOutlet = await tx.outlet.create({
        data: {
          name,
          type,
          address,
          city,
          province,
          postalCode,
          phone,
          email,
          operatingHours,
          logoUrl,
          settings: {
            tutorialCompleted: false,
            currency: 'IDR',
            timezone: 'Asia/Jakarta',
          },
        },
      });

      // Create default categories
      await tx.category.createMany({
        data: DEFAULT_CATEGORIES.map((cat) => ({
          outletId: newOutlet.id,
          name: cat.name,
          icon: cat.icon,
          orderIndex: cat.orderIndex,
          active: true,
        })),
      });

      // Update user with outlet ID
      await tx.user.update({
        where: { id: session.user.id },
        data: { outletId: newOutlet.id },
      });

      // Create trial subscription (7 days)
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);

      await tx.subscription.create({
        data: {
          outletId: newOutlet.id,
          tier: 'BASIC',
          status: 'TRIAL',
          startDate: new Date(),
          endDate: trialEndDate,
          price: 0,
          notes: 'Trial subscription - 7 days',
        },
      });

      return newOutlet;
    });

    return NextResponse.json({
      success: true,
      message: 'Warung berhasil dibuat! 8 kategori default telah ditambahkan.',
      outlet,
    });
  } catch (error) {
    console.error('Setup outlet error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat setup warung' },
      { status: 500 }
    );
  }
}
