import { validateSchema } from '@/middlewares/validate';
import { createTournamentSchema } from '@/validators/tournament';
import * as tournamentService from '@/services/tournamentService';

export async function createTournamentAction(formData: any, currentUserId: string) {
  validateSchema(createTournamentSchema, formData);
  const created = await tournamentService.createTournament({ ...formData, organizer_id: currentUserId });
  return created;
}

export async function registerParticipantAction(tournamentId: string, participantDto: any, currentUserId: string) {
  // participantDto should be validated by DTO
  const p = await tournamentService.registerParticipant(tournamentId, { ...participantDto });
  return p;
}
