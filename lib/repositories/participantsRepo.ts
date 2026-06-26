import { supabase } from '@/lib/supabaseClient';

export async function addParticipant(participant: any) {
  const { data, error } = await supabase.from('tournament_participants').insert(participant).select().single();
  if (error) throw error;
  return data;
}

export async function findParticipantsByTournament(tournamentId: string) {
  const { data, error } = await supabase.from('tournament_participants').select('*').eq('tournament_id', tournamentId);
  if (error) throw error;
  return data;
}
