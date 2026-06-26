'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, TournamentAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listTournamentsAdminAction(
  page = 1,
  search = '',
  status = '',
  gameId = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<TournamentAdmin>> {
  let query = supabaseAdmin
    .from('tournaments')
    .select('*, game:games(name, slug), organizer:profiles(username, email)', { count: 'exact' });

  if (search) query = query.ilike('name', `%${search}%`);
  if (status) query = query.eq('status', status);
  if (gameId) query = query.eq('game_id', gameId);

  const validSort = ['name', 'status', 'start_at', 'entry_fee', 'created_at'].includes(sortBy)
    ? sortBy
    : 'created_at';
  query = query.order(validSort, { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as unknown as TournamentAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function updateTournamentAdminAction(
  id: string,
  formData: Partial<{
    name: string;
    status: string;
    region: string;
    start_at: string;
    entry_fee: number;
    max_participants: number;
  }>
): Promise<ActionResult<TournamentAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('tournaments')
      .update({ ...formData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, game:games(name, slug), organizer:profiles(username, email)')
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/tournaments');
    return { success: true, data: data as unknown as TournamentAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteTournamentAdminAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('tournaments').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/tournaments');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
