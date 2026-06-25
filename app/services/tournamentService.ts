import { Tournament } from '@/types';

export async function fetchTournaments(): Promise<Tournament[]> {
  return [
    {
      id: '1',
      name: 'CS2 League',
      slug: 'cs2-league',
      game_id: 'cs2',
      region: 'BR',
      start_at: new Date().toISOString(),
      entry_fee: 20,
      max_players: 64,
      format: 'single',
      type: 'team',
    },
  ];
}
