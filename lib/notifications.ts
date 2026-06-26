import { supabase } from './supabaseClient';

export async function createNotification(profileId: string, type: string, payload: any) {
  const { data, error } = await supabase.from('notifications').insert([{ profile_id: profileId, type, payload }]);
  if (error) throw error;
  return data;
}

export async function markNotificationRead(id: string) {
  const { data, error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
  return data;
}
