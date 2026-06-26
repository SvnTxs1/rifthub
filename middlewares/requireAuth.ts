import { UnauthorizedError } from '@/lib/errors';

export function requireAuth(userId: string | null) {
  if (!userId) throw new UnauthorizedError('Authentication required');
  return userId;
}
