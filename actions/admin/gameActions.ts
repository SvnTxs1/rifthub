'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, GameAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listGamesAction(
  page = 1,
  search = '',
  genre = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<GameAdmin>> {
  let query = supabaseAdmin.from('games').select('*', { count: 'exact' });

  if (search) query = query.ilike('name', `%${search}%`);
  if (genre) query = query.eq('genre', genre);

  const validSort = ['name', 'genre', 'created_at'].includes(sortBy) ? sortBy : 'created_at';
  query = query.order(validSort, { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as GameAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function createGameAction(formData: {
  name: string;
  slug: string;
  genre?: string;
  banner_url?: string;
}): Promise<ActionResult<GameAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('games')
      .insert(formData)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/games');
    return { success: true, data: data as GameAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function updateGameAction(
  id: string,
  formData: Partial<{ name: string; slug: string; genre: string; banner_url: string }>
): Promise<ActionResult<GameAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('games')
      .update(formData)
      .eq('id', id)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/games');
    return { success: true, data: data as GameAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteGameAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('games').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/games');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function getGameGenresAction(): Promise<string[]> {
  const { data } = await supabaseAdmin
    .from('games')
    .select('genre')
    .not('genre', 'is', null);
  return [...new Set((data ?? []).map((g: { genre: string }) => g.genre).filter(Boolean))];
}
