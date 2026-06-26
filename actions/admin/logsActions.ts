'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import type { PaginatedResult, AuditLog } from '@/types/admin';

const PAGE_SIZE = 20;

export async function listAuditLogsAction(
  page = 1,
  search = '',
  objectType = '',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<AuditLog>> {
  let query = supabaseAdmin
    .from('audit_logs')
    .select('*, actor:profiles(username, email)', { count: 'exact' });

  if (search) query = query.ilike('action', `%${search}%`);
  if (objectType) query = query.eq('object_type', objectType);

  query = query.order('created_at', { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as unknown as AuditLog[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function getAuditObjectTypesAction(): Promise<string[]> {
  const { data } = await supabaseAdmin
    .from('audit_logs')
    .select('object_type')
    .not('object_type', 'is', null);

  return [...new Set((data ?? []).map((l: { object_type: string }) => l.object_type).filter(Boolean))];
}
