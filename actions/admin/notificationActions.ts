'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { revalidatePath } from 'next/cache';
import type { PaginatedResult, NotificationAdmin, ActionResult } from '@/types/admin';

const PAGE_SIZE = 10;

export async function listNotificationsAdminAction(
  page = 1,
  type = '',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResult<NotificationAdmin>> {
  let query = supabaseAdmin
    .from('notifications')
    .select('*, profile:profiles(username, email)', { count: 'exact' });

  if (type) query = query.eq('type', type);

  query = query.order('created_at', { ascending: sortDir === 'asc' });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as unknown as NotificationAdmin[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count ?? 0) / PAGE_SIZE),
  };
}

export async function sendBroadcastNotificationAction(formData: {
  type: 'info' | 'warning' | 'error' | 'admin';
  title: string;
  message: string;
  profileIds?: string[]; // if empty, send to all users
}): Promise<ActionResult<{ count: number }>> {
  try {
    let profileIds = formData.profileIds;

    if (!profileIds || profileIds.length === 0) {
      const { data: profiles } = await supabaseAdmin.from('profiles').select('id');
      profileIds = (profiles ?? []).map((p: { id: string }) => p.id);
    }

    const notifications = profileIds.map((id) => ({
      profile_id: id,
      type: formData.type,
      payload: { title: formData.title, message: formData.message },
      is_read: false,
    }));

    const { error } = await supabaseAdmin.from('notifications').insert(notifications);
    if (error) return { success: false, error: error.message };

    revalidatePath('/admin/notifications');
    return { success: true, data: { count: notifications.length } };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}

export async function deleteNotificationAdminAction(id: string): Promise<ActionResult> {
  try {
    const { error } = await supabaseAdmin.from('notifications').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    revalidatePath('/admin/notifications');
    return { success: true, data: undefined };
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Erro desconhecido' };
  }
}
