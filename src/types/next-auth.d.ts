import { DefaultSession } from 'next-auth';
import { UserRole } from '@prisma/client';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      outletId: string | null;
      outlet?: {
        id: string;
        name: string;
        type: string;
      } | null;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    role: UserRole;
    outletId: string | null;
    outlet?: {
      id: string;
      name: string;
      type: string;
    } | null;
    emailVerified: Date | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: UserRole;
    outletId: string | null;
    outlet?: {
      id: string;
      name: string;
      type: string;
    } | null;
  }
}
