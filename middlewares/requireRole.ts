import { UnauthorizedError } from '@/lib/errors';

export function requireRole(userRole: string | null, roles: string[] = []) {
  if (!userRole) throw new UnauthorizedError('Authentication required');
  if (!roles.includes(userRole)) throw new UnauthorizedError('Insufficient permissions');
  return true;
}
