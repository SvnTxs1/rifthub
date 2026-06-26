import { supabase } from '@/lib/supabaseClient';

export async function createTournament(tournament: any) {
  const { data, error } = await supabase.from('tournaments').insert(tournament).select().single();
  if (error) throw error;
  return data;
}

export async function getTournamentById(id: string) {
  const { data, error } = await supabase.from('tournaments').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function listTournaments(options: any = {}) {
  const { data, error } = await supabase.from('tournaments').select('*').order('start_at', { ascending: true });
  if (error) throw error;
  return data;
}
