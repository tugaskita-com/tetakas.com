import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { loginSchema } from '@/lib/validations/auth';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';
import { UserRole } from '@prisma/client';

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      async authorize(credentials) {
        try {
          console.log('🔍 Authorize function called with credentials:', {
            email: credentials?.email,
            hasPassword: !!credentials?.password
          });

          // Validate input
          const validatedFields = loginSchema.safeParse(credentials);

          if (!validatedFields.success) {
            console.error('❌ Validation failed:', validatedFields.error.flatten());
            return null;
          }

          const { email, password } = validatedFields.data;
          console.log('✅ Validation passed for:', email);

          // Find user
          const user = await prisma.user.findUnique({
            where: { email },
            include: { outlet: true },
          });

          if (!user) {
            console.log('❌ User not found:', email);
            return null;
          }

          console.log('✅ User found:', { id: user.id, email: user.email, active: user.active, emailVerified: !!user.emailVerified });

          // Check if email is verified
          if (!user.emailVerified) {
            console.log('❌ Email not verified');
            throw new Error('Email belum diverifikasi. Silakan cek email Anda untuk verifikasi.');
          }

          // Check if user is active
          if (!user.active) {
            console.log('❌ User not active');
            throw new Error('Akun Anda telah dinonaktifkan. Hubungi admin untuk info lebih lanjut.');
          }

          // Verify password
          const isValidPassword = await verifyPassword(password, user.password);

          if (!isValidPassword) {
            console.log('❌ Invalid password');
            return null;
          }

          console.log('✅ Password valid');

          // Update last login
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
          });

          console.log('✅ Last login updated');

          // Return user object (excluding password)
          const returnUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            outletId: user.outletId,
            outlet: user.outlet,
            emailVerified: user.emailVerified,
          };

          console.log('✅ Returning user:', { id: returnUser.id, email: returnUser.email });
          return returnUser;
        } catch (error) {
          console.error('💥 Error in authorize function:', error);
          // Re-throw error to be caught by NextAuth
          throw error;
        }
      },
    }),
  ],
  pages: {
    signIn: '/',
    error: '/',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.outletId = user.outletId;
        token.outlet = user.outlet;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.outletId = token.outletId as string | null;
        session.user.outlet = token.outlet as { id: string; name: string; type: string } | null | undefined;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  trustHost: true,
};
