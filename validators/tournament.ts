import { z } from 'zod';

export const createTournamentSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  game_id: z.string().uuid(),
  start_at: z.string().optional(),
  end_at: z.string().optional(),
  entry_fee: z.number().nonnegative().optional(),
  max_participants: z.number().int().positive().optional(),
  format: z.enum(['single','double']).optional(),
  type: z.enum(['solo','team']).optional()
});
