'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, BannerAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listBannersAdminAction(
  page = 1,
  sortBy = 'position',
  sortDir: 'asc' | 'desc' = 'asc'
): Promise<PaginatedResult<BannerAdmin>> {
  const query = supabaseAdmin
    .from('banners')
    .select('*', { count: 'exact' })
    .order(sortBy, { ascending: sortDir === 'asc' })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as BannerAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function createBannerAction(formData: {
  title: string;
  subtitle?: string;
  image_url?: string;
  link_url?: string;
  position?: number;
  is_active?: boolean;
  starts_at?: string;
  ends_at?: string;
}): Promise<ActionResult<BannerAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('banners')
      .insert(formData)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/banners');
    return { success: true, data: data as BannerAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function updateBannerAction(
  id: string,
  formData: Partial<{
    title: string;
    subtitle: string;
    image_url: string;
    link_url: string;
    position: number;
    is_active: boolean;
    starts_at: string;
    ends_at: string;
  }>
): Promise<ActionResult<BannerAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('banners')
      .update({ ...formData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/banners');
    return { success: true, data: data as BannerAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function toggleBannerAction(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin
      .from('banners')
      .update({ is_active: !isActive, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/banners');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteBannerAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('banners').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/banners');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
