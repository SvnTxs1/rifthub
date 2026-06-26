export type CreateTournamentDTO = {
  name: string;
  slug: string;
  game_id: string;
  start_at?: string;
  end_at?: string;
  entry_fee?: number;
  max_participants?: number;
  format?: 'single'|'double';
  type?: 'solo'|'team';
};

export type RegisterParticipantDTO = {
  profile_id?: string;
  team_id?: string;
  seed?: number;
};
