import * as participantsRepo from '@/lib/repositories/participantsRepo';
import { supabase } from '@/lib/supabaseClient';

export async function generateSingleElimination(tournamentId: string) {
  const participants = await participantsRepo.findParticipantsByTournament(tournamentId);
  // call DB function
  await supabase.rpc('fn_generate_single_elimination', { tournament_uuid: tournamentId });
}
