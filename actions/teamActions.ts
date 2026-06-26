import * as teamsRepo from '@/lib/repositories/teamsRepo';

export async function createTeamAction(payload: any, currentUserId: string) {
  // minimal: use teams table via supabase directly
  const { supabase } = await import('@/lib/supabaseClient');
  const { data, error } = await supabase.from('teams').insert([{ ...payload, owner_id: currentUserId }]).select().single();
  if (error) throw error;
  return data;
}
