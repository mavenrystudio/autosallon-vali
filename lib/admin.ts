import { getServerSession } from 'next-auth';
import type { UserRole } from '@/prisma/generated/client';
import { authOptions } from '@/lib/auth';

export async function getAdminSession(roles: UserRole[] = ['ADMIN', 'INVENTORY_MANAGER']) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.role) return null;
  return roles.includes(session.user.role) ? session : null;
}

export async function authorizeAdminApi(roles: UserRole[] = ['ADMIN', 'INVENTORY_MANAGER']) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.role) return { session: null, status: 401 as const };
  if (!roles.includes(session.user.role)) return { session: null, status: 403 as const };
  return { session, status: 200 as const };
}
