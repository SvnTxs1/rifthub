'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, CategoryAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listCategoriesAction(
  page = 1,
  search = '',
  sortBy = 'created_at',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<CategoryAdmin>> {
  let query = supabaseAdmin.from('categories').select('*', { count: 'exact' });

  if (search) query = query.ilike('name', `%${search}%`);

  const validSort = ['name', 'created_at', 'updated_at'].includes(sortBy) ? sortBy : 'created_at';
  query = query.order(validSort, { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as CategoryAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function createCategoryAction(formData: {
  name: string;
  slug: string;
  description?: string;
  color?: string;
}): Promise<ActionResult<CategoryAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .insert(formData)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/categories');
    return { success: true, data: data as CategoryAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function updateCategoryAction(
  id: string,
  formData: Partial<{ name: string; slug: string; description: string; color: string }>
): Promise<ActionResult<CategoryAdmin>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .update({ ...formData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/categories');
    return { success: true, data: data as CategoryAdmin };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('categories').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/categories');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
