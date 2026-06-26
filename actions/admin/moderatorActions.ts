'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, UserAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listModeratorsAdminAction(
  page = 1,
  search = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<UserAdmin>> {
  let query = supabaseAdmin
    .from('profiles')
    .select('*', { count: 'exact' })
    .in('role', ['organizer', 'admin']);

  if (search) {
    query = query.or(`username.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const validSort = ['username', 'email', 'role', 'created_at'].includes(sortBy)
    ? sortBy
    : 'created_at';
  query = query.order(validSort, { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as UserAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function promoteToModeratorAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'organizer', updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/moderators');
    revalidatePath('/admin/users');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function demoteFromModeratorAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'user', updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/moderators');
    revalidatePath('/admin/users');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
