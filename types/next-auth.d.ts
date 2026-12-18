import type { UserRole } from '@/prisma/generated/client';
import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: UserRole | null;
    } & DefaultSession['user'];
  }

  interface User {
    role: UserRole | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId: string;
    role: UserRole | null;
  }
}
