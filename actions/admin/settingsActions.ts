'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { AppSetting, ActionResult } from '@/types/admin';

export async function getSettingsAction(): Promise<AppSetting[]> {
  const { data, error } = await supabaseAdmin
    .from('app_settings')
    .select('*')
    .order('key', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AppSetting[];
}

export async function updateSettingAction(
  key: string,
  value: unknown
): Promise<ActionResult<AppSetting>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('app_settings')
      .upsert({ key, value, updated_at: new Date().toISOString() })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/settings');
    return { success: true, data: data as AppSetting };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function updateSettingsBulkAction(
  settings: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const rows = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabaseAdmin
      .from('app_settings')
      .upsert(rows, { onConflict: 'key' });

    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/settings');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
