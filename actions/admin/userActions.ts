'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, UserAdmin, ActionResult, AdminRole } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listUsersAdminAction(
  page = 1,
  search = '',
  role = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<UserAdmin>> {
  let query = supabaseAdmin.from('profiles').select('*', { count: 'exact' });

  if (search) {
    query = query.or(`username.ilike.%${search}%,email.ilike.%${search}%`);
  }
  if (role) query = query.eq('role', role);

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

export async function updateUserRoleAction(
  id: string,
  role: AdminRole
): Promise<ActionResult<UserAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/users');
    return { success: true, data: data as UserAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteUserAdminAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('profiles').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/users');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
