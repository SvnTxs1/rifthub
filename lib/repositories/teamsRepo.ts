import { supabase } from '@/lib/supabaseClient';

export async function createTeam(team: any) {
  const { data, error } = await supabase.from('teams').insert(team).select().single();
  if (error) throw error;
  return data;
}

export async function getTeamById(id: string) {
  const { data, error } = await supabase.from('teams').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function listTeamsByProfile(profileId: string) {
  const { data, error } = await supabase.from('team_members').select('team(*)').eq('profile_id', profileId);
  if (error) throw error;
  return data;
}
