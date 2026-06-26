import { supabase } from '@/lib/supabaseClient';

export async function createMatch(match: any) {
  const { data, error } = await supabase.from('matches').insert(match).select().single();
  if (error) throw error;
  return data;
}

export async function updateMatch(id: string, patch: any) {
  const { data, error } = await supabase.from('matches').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function getMatchesByTournament(tournamentId: string) {
  const { data, error } = await supabase.from('matches').select('*').eq('tournament_id', tournamentId);
  if (error) throw error;
  return data;
}
