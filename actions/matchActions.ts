import * as matchesRepo from '@/lib/repositories/matchesRepo';
import { BadRequestError } from '@/lib/errors';

export async function reportMatchResult(matchId: string, reporterId: string, scores: any, evidence: string[] = []) {
  // create report entry
  const { supabase } = await import('@/lib/supabaseClient');
  const { data, error } = await supabase.from('match_reports').insert([{ match_id: matchId, reporter_profile_id: reporterId, scores, evidence_urls: evidence }]).select().single();
  if (error) throw new BadRequestError('Could not create match report');
  return data;
}

export async function confirmMatchResult(matchId: string, winnerParticipantId: string) {
  // update match
  const updated = await matchesRepo.updateMatch(matchId, { winner: winnerParticipantId, status: 'finished' });
  return updated;
}
