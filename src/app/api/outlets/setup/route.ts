import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const outletSchema = z.object({
  name: z.string().min(3).max(100),
  type: z.string().min(1),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  phone: z.string().optional(),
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
    const validatedData = outletSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Data tidak valid', details: validatedData.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, type, address, city, province, phone } = validatedData.data;

    // Create outlet and update user
    const outlet = await prisma.outlet.create({
      data: {
        name,
        type,
        address,
        city,
        province,
        phone,
      },
    });

    // Update user with outlet ID
    await prisma.user.update({
      where: { id: session.user.id },
      data: { outletId: outlet.id },
    });

    return NextResponse.json({
      success: true,
      message: 'Warung berhasil dibuat',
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
