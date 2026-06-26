// Admin-specific types extending the base types

export type AdminRole = 'user' | 'organizer' | 'captain' | 'admin';

export type GameAdmin = {
  id: string;
  name: string;
  slug: string;
  genre: string | null;
  banner_url: string | null;
  created_at: string;
};

export type CategoryAdmin = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  created_at: string;
  updated_at: string;
};

export type TournamentAdmin = {
  id: string;
  name: string;
  slug: string;
  status: string;
  game_id: string;
  game?: { name: string; slug: string };
  organizer_id: string;
  organizer?: { username: string; email: string };
  region: string | null;
  start_at: string | null;
  entry_fee: number;
  max_participants: number | null;
  format: 'single' | 'double';
  type: 'solo' | 'team';
  created_at: string;
  updated_at: string;
};

export type TeamAdmin = {
  id: string;
  name: string;
  tag: string | null;
  slug: string;
  logo_url: string | null;
  owner_id: string;
  owner?: { username: string; email: string };
  created_at: string;
  updated_at: string;
  member_count?: number;
};

export type UserAdmin = {
  id: string;
  auth_uid: string | null;
  email: string | null;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  region: string | null;
  role: AdminRole;
  created_at: string;
  updated_at: string;
};

export type NotificationAdmin = {
  id: string;
  profile_id: string | null;
  profile?: { username: string; email: string };
  type: 'info' | 'warning' | 'error' | 'payment' | 'match' | 'admin';
  payload: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
};

export type BannerAdmin = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  position: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AppSetting = {
  key: string;
  value: unknown;
  description: string | null;
  updated_at: string;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  actor?: { username: string; email: string };
  action: string;
  object_type: string | null;
  object_id: string | null;
  data: Record<string, unknown> | null;
  created_at: string;
};

export type DashboardStats = {
  totalUsers: number;
  totalTournaments: number;
  totalTeams: number;
  totalGames: number;
  activeTournaments: number;
  totalRevenue: number;
  newUsersThisMonth: number;
  pendingReports: number;
};

export type PaginatedResult<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
