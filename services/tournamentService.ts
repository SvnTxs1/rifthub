import * as tournamentsRepo from '@/lib/repositories/tournamentsRepo';
import * as participantsRepo from '@/lib/repositories/participantsRepo';
import { BadRequestError } from '@/lib/errors';

export async function createTournament(data: any) {
  // basic validation left to validators
  const tournament = await tournamentsRepo.createTournament(data);
  return tournament;
}

export async function registerParticipant(tournamentId: string, participant: any) {
  // ensure tournament exists
  const t = await tournamentsRepo.getTournamentById(tournamentId);
  if (!t) throw new BadRequestError('Tournament not found');

  // TODO: check entry fee & payment
  const p = await participantsRepo.addParticipant({ ...participant, tournament_id: tournamentId });
  return p;
}
