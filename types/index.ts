export type UserProfile = {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  region?: string;
  bio?: string;
};

export type Game = {
  id: string;
  name: string;
  slug: string;
  genre: string;
  banner_url?: string;
};

export type Tournament = {
  id: string;
  name: string;
  slug: string;
  game_id: string;
  region: string;
  start_at: string;
  entry_fee: number;
  max_players: number;
  format: 'single' | 'double';
  type: 'solo' | 'team';
};

export type Profile = {
  id: string;
  auth_uid?: string;
  email?: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  role: 'user' | 'organizer' | 'captain' | 'admin';
  created_at: string;
};

export type TournamentSummary = {
  id: string;
  name: string;
  slug: string;
  start_at?: string;
  entry_fee?: number;
};
