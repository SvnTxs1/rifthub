'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, TeamAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listTeamsAdminAction(
  page = 1,
  search = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<TeamAdmin>> {
  let query = supabaseAdmin
    .from('teams')
    .select('*, owner:profiles(username, email)', { count: 'exact' });

  if (search) query = query.ilike('name', `%${search}%`);

  const validSort = ['name', 'tag', 'created_at'].includes(sortBy) ? sortBy : 'created_at';
  query = query.order(validSort, { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as unknown as TeamAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function updateTeamAdminAction(
  id: string,
  formData: Partial<{ name: string; tag: string; logo_url: string }>
): Promise<ActionResult<TeamAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('teams')
      .update({ ...formData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, owner:profiles(username, email)')
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/teams');
    return { success: true, data: data as unknown as TeamAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteTeamAdminAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('teams').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/teams');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
