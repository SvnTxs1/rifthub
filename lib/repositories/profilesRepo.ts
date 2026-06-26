import { supabase } from '@/lib/supabaseClient';

export async function findProfileByAuthUid(authUid: string) {
  const { data, error } = await supabase.from('profiles').select('*').eq('auth_uid', authUid).single();
  if (error) throw error;
  return data;
}

export async function findProfileById(id: string) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createProfile(profile: any) {
  const { data, error } = await supabase.from('profiles').insert(profile).select().single();
  if (error) throw error;
  return data;
}
