-- RiftHub Initial Schema for PostgreSQL / Supabase
-- Includes: enums, tables, indexes, FKs, constraints, triggers, functions, RLS policies and comments.

-- REQUIREMENTS: run in a Supabase/Postgres DB with extensions: pgcrypto

-- ---------------------------
-- 1) Extensions
-- ---------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------
-- 2) Enums
-- ---------------------------

-- roles for profiles
CREATE TYPE role_enum AS ENUM ('user', 'organizer', 'captain', 'admin');

-- tournament format: bracket type
CREATE TYPE tournament_format_enum AS ENUM ('single', 'double');

-- tournament participant type
CREATE TYPE tournament_type_enum AS ENUM ('solo', 'team');

-- match status
CREATE TYPE match_status_enum AS ENUM ('pending','ongoing','finished','disputed','canceled');

-- participant status
CREATE TYPE participant_status_enum AS ENUM ('registered','paid','checked_in','disqualified','removed');

-- transaction status
CREATE TYPE transaction_status_enum AS ENUM ('pending','paid','failed','refunded','canceled');

-- payout status
CREATE TYPE payout_status_enum AS ENUM ('pending','processing','sent','failed');

-- notification type
CREATE TYPE notification_type_enum AS ENUM ('info','warning','error','payment','match','admin');

-- ---------------------------
-- 3) Core tables
-- ---------------------------

-- profiles: user public profile linked to auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid uuid UNIQUE, -- optional mapping to auth.users.id in Supabase
  email text,
  username text NOT NULL,
  display_name text,
  avatar_url text,
  region text,
  bio text,
  role role_enum NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE profiles IS 'Public user profiles. Link auth via auth_uid when using Supabase Auth.';
COMMENT ON COLUMN profiles.auth_uid IS 'Optional mapping to auth.users.id (Supabase)';
COMMENT ON COLUMN profiles.username IS 'Unique display handle used across the platform';
COMMENT ON COLUMN profiles.role IS 'Role for authorization checks';

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username ON profiles (lower(username));
CREATE INDEX IF NOT EXISTS idx_profiles_region ON profiles (region);

-- games: catalog of supported games
CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  genre text,
  banner_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE games IS 'Catalog of games (e.g. CS2, Valorant, Tekken).';

-- teams
CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tag text,
  slug text NOT NULL UNIQUE,
  logo_url text,
  owner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE teams IS 'Teams composed by profiles. owner_id is the creator/manager.';
COMMENT ON COLUMN teams.tag IS 'Short team tag like RFT';

CREATE INDEX IF NOT EXISTS idx_teams_owner ON teams (owner_id);
CREATE INDEX IF NOT EXISTS idx_teams_name ON teams (lower(name));

-- team_members
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role role_enum NOT NULL DEFAULT 'user', -- captain / player mapped to role_enum
  joined_at timestamptz NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  UNIQUE (team_id, profile_id)
);

COMMENT ON TABLE team_members IS 'Membership join table between teams and profiles.';

CREATE INDEX IF NOT EXISTS idx_team_members_team ON team_members (team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_profile ON team_members (profile_id);

-- team_invites
CREATE TABLE IF NOT EXISTS team_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  invited_email text,
  invited_profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  token text NOT NULL UNIQUE,
  role role_enum NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  accepted_at timestamptz
);

COMMENT ON TABLE team_invites IS 'Invites to join teams by email or existing profile.';
CREATE INDEX IF NOT EXISTS idx_team_invites_team ON team_invites (team_id);

-- tournaments
CREATE TABLE IF NOT EXISTS tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE SET NULL,
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE RESTRICT,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  banner_url text,
  region text,
  start_at timestamptz,
  end_at timestamptz,
  timezone text,
  entry_fee numeric(10,2) DEFAULT 0.00,
  currency text DEFAULT 'BRL',
  max_participants integer,
  format tournament_format_enum NOT NULL DEFAULT 'single',
  type tournament_type_enum NOT NULL DEFAULT 'team',
  checkin_open_minutes integer DEFAULT 30,
  checkin_close_minutes integer DEFAULT 5,
  status text NOT NULL DEFAULT 'draft', -- draft, registration, checkin, ongoing, finished, canceled
  prize_distribution jsonb, -- e.g. [{place:1,percent:70},...]
  rules_id uuid REFERENCES tournament_rules(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE tournaments IS 'Tournaments created by organizers. Supports solo/team and paid entry.';
COMMENT ON COLUMN tournaments.format IS 'Bracket format: single or double elimination.';
COMMENT ON COLUMN tournaments.type IS 'Whether tournament is solo players or teams.';

CREATE INDEX IF NOT EXISTS idx_tournaments_organizer ON tournaments (organizer_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_game ON tournaments (game_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_slug ON tournaments (slug);
CREATE INDEX IF NOT EXISTS idx_tournaments_start_at ON tournaments (start_at);

-- tournament_rules
CREATE TABLE IF NOT EXISTS tournament_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  content text,
  bracket_settings jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE tournament_rules IS 'Optional rules and bracket settings stored per tournament.';

-- tournament_participants: either user (solo) or team
CREATE TABLE IF NOT EXISTS tournament_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL, -- for solo players
  team_id uuid REFERENCES teams(id) ON DELETE SET NULL, -- for team participants
  seed integer, -- optional seeding
  status participant_status_enum NOT NULL DEFAULT 'registered',
  paid_amount numeric(10,2) DEFAULT 0.00,
  joined_at timestamptz NOT NULL DEFAULT now(),
  checked_in_at timestamptz,
  disqualified_at timestamptz,
  UNIQUE (tournament_id, profile_id, team_id)
);

COMMENT ON TABLE tournament_participants IS 'Registrations for tournaments. profile_id or team_id must be set (but not both).';

CREATE INDEX IF NOT EXISTS idx_participants_tournament ON tournament_participants (tournament_id);
CREATE INDEX IF NOT EXISTS idx_participants_profile ON tournament_participants (profile_id);
CREATE INDEX IF NOT EXISTS idx_participants_team ON tournament_participants (team_id);

-- brackets: grouping of rounds for a tournament
CREATE TABLE IF NOT EXISTS brackets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name text,
  type tournament_format_enum NOT NULL DEFAULT 'single',
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE brackets IS 'Brackets per tournament (allows supporting winners/losers brackets for double-elim).';
CREATE INDEX IF NOT EXISTS idx_brackets_tournament ON brackets (tournament_id);

-- rounds: logical rounds inside a bracket
CREATE TABLE IF NOT EXISTS rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bracket_id uuid NOT NULL REFERENCES brackets(id) ON DELETE CASCADE,
  round_number integer NOT NULL,
  name text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bracket_id, round_number)
);

COMMENT ON TABLE rounds IS 'Rounds (e.g., Round of 64, Quarterfinals) inside a bracket.';
CREATE INDEX IF NOT EXISTS idx_rounds_bracket ON rounds (bracket_id);

-- matches
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bracket_id uuid REFERENCES brackets(id) ON DELETE CASCADE,
  round_id uuid REFERENCES rounds(id) ON DELETE CASCADE,
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  slot_a uuid REFERENCES tournament_participants(id),
  slot_b uuid REFERENCES tournament_participants(id),
  scheduled_at timestamptz,
  best_of integer DEFAULT 1,
  scores jsonb, -- structure: {a:score,b:score, games: [...]}
  status match_status_enum NOT NULL DEFAULT 'pending',
  winner uuid REFERENCES tournament_participants(id),
  next_match_id uuid REFERENCES matches(id) ON DELETE SET NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE matches IS 'Individual matches between two participants. winner references the participant id.';
CREATE INDEX IF NOT EXISTS idx_matches_tournament ON matches (tournament_id);
CREATE INDEX IF NOT EXISTS idx_matches_round ON matches (round_id);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches (status);

-- match_reports
CREATE TABLE IF NOT EXISTS match_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  reporter_profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reported_at timestamptz NOT NULL DEFAULT now(),
  scores jsonb,
  evidence_urls text[],
  status text NOT NULL DEFAULT 'pending', -- pending, accepted, rejected
  moderator_id uuid REFERENCES profiles(id),
  moderated_at timestamptz,
  notes text
);

COMMENT ON TABLE match_reports IS 'Reports submitted by players after a match (scores, screenshots).';
CREATE INDEX IF NOT EXISTS idx_match_reports_match ON match_reports (match_id);

-- check_ins
CREATE TABLE IF NOT EXISTS check_ins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES tournament_participants(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  method text -- e.g., 'auto', 'manual', 'qr'
);

COMMENT ON TABLE check_ins IS 'Records of participant check-ins for tournaments.';
CREATE INDEX IF NOT EXISTS idx_checkins_tournament ON check_ins (tournament_id);
CREATE INDEX IF NOT EXISTS idx_checkins_participant ON check_ins (participant_id);

-- transactions
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid REFERENCES tournaments(id) ON DELETE SET NULL,
  profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  team_id uuid REFERENCES teams(id) ON DELETE SET NULL,
  provider text, -- e.g., 'asaas'
  provider_ref text, -- provider-specific reference
  method text, -- 'pix', 'card', etc.
  amount numeric(10,2) NOT NULL,
  currency text DEFAULT 'BRL',
  status transaction_status_enum NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE transactions IS 'Payment transactions for entries and refunds.';
CREATE INDEX IF NOT EXISTS idx_transactions_tournament ON transactions (tournament_id);
CREATE INDEX IF NOT EXISTS idx_transactions_profile ON transactions (profile_id);

-- payouts
CREATE TABLE IF NOT EXISTS payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid REFERENCES tournaments(id) ON DELETE SET NULL,
  recipient_profile_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  recipient_team_id uuid REFERENCES teams(id) ON DELETE SET NULL,
  amount numeric(10,2) NOT NULL,
  status payout_status_enum NOT NULL DEFAULT 'pending',
  provider_ref text,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE payouts IS 'Payouts to winners or refunds.';
CREATE INDEX IF NOT EXISTS idx_payouts_tournament ON payouts (tournament_id);

-- notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type_enum NOT NULL DEFAULT 'info',
  payload jsonb,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE notifications IS 'In-app notifications for users.';
CREATE INDEX IF NOT EXISTS idx_notifications_profile ON notifications (profile_id);

-- audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  object_type text,
  object_id uuid,
  data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE audit_logs IS 'Immutable audit trail for critical actions.';
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs (actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_object ON audit_logs (object_type, object_id);

-- ---------------------------
-- 4) Constraints and helper checks
-- ---------------------------

-- Ensure tournament participants are either profile OR team, not both or neither
ALTER TABLE tournament_participants
  ADD CONSTRAINT chk_participant_profile_xor_team CHECK (
    (profile_id IS NOT NULL AND team_id IS NULL) OR (profile_id IS NULL AND team_id IS NOT NULL)
  );

-- Ensure tournament type matches participant type on insert
CREATE OR REPLACE FUNCTION fn_check_participant_type() RETURNS trigger AS $$
BEGIN
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
    PERFORM 1 FROM tournaments t WHERE t.id = NEW.tournament_id AND (
      (t.type = 'solo' AND NEW.profile_id IS NOT NULL) OR (t.type = 'team' AND NEW.team_id IS NOT NULL)
    );
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Participant type mismatch with tournament.type';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_participant_type
  BEFORE INSERT OR UPDATE ON tournament_participants
  FOR EACH ROW EXECUTE FUNCTION fn_check_participant_type();

-- ---------------------------
-- 5) Audit trigger and function
-- ---------------------------

CREATE OR REPLACE FUNCTION fn_audit_log() RETURNS trigger AS $$
DECLARE
  v_actor uuid := NULL;
  v_action text := TG_OP;
  v_object text := TG_TABLE_NAME;
  v_obj_id uuid := NULL;
  v_data jsonb;
BEGIN
  -- try to get current user from session function (Supabase sets current_setting('request.jwt.claims.sub') sometimes)
  BEGIN
    v_actor := current_setting('request.jwt.claims.sub')::uuid;
  EXCEPTION WHEN OTHERS THEN
    v_actor := NULL;
  END;

  IF TG_OP = 'INSERT' THEN
    v_data := row_to_json(NEW)::jsonb;
    IF NEW.id IS NOT NULL THEN v_obj_id := NEW.id; END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    v_data := json_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW))::jsonb;
    IF NEW.id IS NOT NULL THEN v_obj_id := NEW.id; END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_data := row_to_json(OLD)::jsonb;
    IF OLD.id IS NOT NULL THEN v_obj_id := OLD.id; END IF;
  END IF;

  INSERT INTO audit_logs(actor_id, action, object_type, object_id, data)
  VALUES (v_actor, v_action, v_object, v_obj_id, v_data);

  RETURN (TG_OP = 'DELETE') ? OLD : NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach audit trigger to critical tables
DO $$
DECLARE
  tbl text;
BEGIN
  FOR tbl IN SELECT unnest(array['tournaments','tournament_participants','matches','transactions','payouts','match_reports','teams'])
  LOOP
    EXECUTE format('CREATE TRIGGER trg_audit_%s AFTER INSERT OR UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION fn_audit_log()', tbl, tbl);
  END LOOP;
END$$;

-- ---------------------------
-- 6) Bracket generation function (single-elimination)
-- ---------------------------

-- Basic single-elimination generator: deterministic seeding order; fills byes and creates rounds & matches.
CREATE OR REPLACE FUNCTION fn_generate_single_elimination(tournament_uuid uuid) RETURNS void AS $$
DECLARE
  participants uuid[];
  p_count int;
  bracket_id uuid;
  rounds_needed int;
  round int;
  matches_in_round int;
  i int;
  slot_a uuid;
  slot_b uuid;
  match_id uuid;
  next_round_match uuid;
BEGIN
  -- get participants
  SELECT array_agg(id ORDER BY seed NULLS LAST, joined_at) INTO participants FROM tournament_participants WHERE tournament_id = tournament_uuid;
  IF participants IS NULL OR array_length(participants,1) < 2 THEN
    RAISE NOTICE 'Not enough participants to generate bracket';
    RETURN;
  END IF;

  p_count := array_length(participants,1);

  -- create bracket entry
  INSERT INTO brackets (tournament_id, name, type) VALUES (tournament_uuid, 'Main Bracket', 'single') RETURNING id INTO bracket_id;

  -- rounds needed = ceil(log2(p_count))
  rounds_needed := ceil(log(2, GREATEST(p_count::numeric,2)));

  -- create rounds
  FOR round IN 1..rounds_needed LOOP
    INSERT INTO rounds (bracket_id, round_number, name) VALUES (bracket_id, round, 'Round '||round);
  END LOOP;

  -- initial pairing: naive pairing 1vN,2vN-1, etc.
  i := 1;
  WHILE i <= p_count/2::int LOOP
    slot_a := participants[i];
    slot_b := participants[p_count - i + 1];
    INSERT INTO matches (bracket_id, tournament_id, slot_a, slot_b, best_of, status) VALUES (bracket_id, tournament_uuid, slot_a, slot_b, 1, 'pending');
    i := i + 1;
  END LOOP;

  -- Note: this function creates matches in a flat way. A more advanced generator should fill round_id, next_match_id relations.
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION fn_generate_single_elimination(uuid) IS 'Create a simple single-elimination bracket for a tournament. This basic generator pairs participants and creates match records; can be extended to populate rounds and next_match pointers.';

-- ---------------------------
-- 7) Row-Level Security (RLS) & Policies
-- ---------------------------

-- Enable RLS where appropriate
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- helpers: get current user id from JWT claim
CREATE OR REPLACE FUNCTION current_user_id() RETURNS uuid AS $$
BEGIN
  RETURN NULLIF(current_setting('request.jwt.claims.sub', true), '')::uuid;
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- profiles policies
CREATE POLICY "profiles_select_public" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_self" ON profiles FOR UPDATE USING (id = current_user_id()) WITH CHECK (id = current_user_id());
CREATE POLICY "profiles_insert_authenticated" ON profiles FOR INSERT WITH CHECK (true);

-- teams policies
CREATE POLICY "teams_select_public" ON teams FOR SELECT USING (true);
CREATE POLICY "teams_insert_authenticated" ON teams FOR INSERT WITH CHECK (true);
CREATE POLICY "teams_manage_owner" ON teams FOR UPDATE, DELETE USING (owner_id = current_user_id());

-- team_members policies
CREATE POLICY "team_members_select_team" ON team_members FOR SELECT USING ( team_id IN (SELECT t.id FROM teams t WHERE t.owner_id = current_user_id() OR EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = t.id AND tm.profile_id = current_user_id() AND tm.role IN ('captain','admin'))) );
CREATE POLICY "team_members_insert" ON team_members FOR INSERT USING (EXISTS (SELECT 1 FROM teams t WHERE t.id = team_id AND t.owner_id = current_user_id())) WITH CHECK (EXISTS (SELECT 1 FROM teams t WHERE t.id = team_id AND t.owner_id = current_user_id()));

-- tournaments policies
-- public can SELECT tournaments with status != 'draft'
CREATE POLICY "tournaments_select_public" ON tournaments FOR SELECT USING (status != 'draft' OR organizer_id = current_user_id());
CREATE POLICY "tournaments_insert_authenticated" ON tournaments FOR INSERT WITH CHECK (organizer_id = current_user_id());
CREATE POLICY "tournaments_update_organizer" ON tournaments FOR UPDATE, DELETE USING (organizer_id = current_user_id());

-- tournament participants policies
CREATE POLICY "participants_select_tournament" ON tournament_participants FOR SELECT USING (tournament_id IN (SELECT id FROM tournaments WHERE status != 'draft' OR organizer_id = current_user_id()));
CREATE POLICY "participants_insert_self_or_team" ON tournament_participants FOR INSERT USING ( (profile_id IS NOT NULL AND profile_id = current_user_id()) OR (team_id IS NOT NULL AND EXISTS(SELECT 1 FROM team_members tm WHERE tm.team_id = team_id AND tm.profile_id = current_user_id() AND tm.is_active)) ) WITH CHECK ( (profile_id IS NOT NULL AND profile_id = current_user_id()) OR (team_id IS NOT NULL AND EXISTS(SELECT 1 FROM team_members tm WHERE tm.team_id = team_id AND tm.profile_id = current_user_id() AND tm.is_active)) );
CREATE POLICY "participants_update_organizer" ON tournament_participants FOR UPDATE USING ( EXISTS (SELECT 1 FROM tournaments t WHERE t.id = tournament_participants.tournament_id AND t.organizer_id = current_user_id()) );

-- matches policies
CREATE POLICY "matches_select_tournament_public" ON matches FOR SELECT USING ( tournament_id IN (SELECT id FROM tournaments WHERE status != 'draft' OR organizer_id = current_user_id()) );
CREATE POLICY "matches_update_organizer_or_moderator" ON matches FOR UPDATE USING ( EXISTS (SELECT 1 FROM tournaments t WHERE t.id = matches.tournament_id AND t.organizer_id = current_user_id()) );

-- transactions policies
CREATE POLICY "transactions_insert_owner" ON transactions FOR INSERT WITH CHECK (profile_id = current_user_id() OR team_id IN (SELECT team_id FROM team_members WHERE profile_id = current_user_id()));
CREATE POLICY "transactions_select_owner" ON transactions FOR SELECT USING ( profile_id = current_user_id() OR team_id IN (SELECT team_id FROM team_members WHERE profile_id = current_user_id()) OR tournament_id IN (SELECT id FROM tournaments WHERE organizer_id = current_user_id()) );

-- payouts policies
CREATE POLICY "payouts_select_admin_or_recipient" ON payouts FOR SELECT USING ( recipient_profile_id = current_user_id() OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin') );

-- audit_logs should only be selectable by admin
CREATE POLICY "audit_select_admin_only" ON audit_logs FOR SELECT USING ( EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin') );
CREATE POLICY "audit_insert_internal" ON audit_logs FOR INSERT WITH CHECK (true);

-- notifications
CREATE POLICY "notifications_select_owner" ON notifications FOR SELECT USING ( profile_id = current_user_id() );
CREATE POLICY "notifications_manage_owner" ON notifications FOR UPDATE, DELETE, INSERT USING ( profile_id = current_user_id() ) WITH CHECK ( profile_id = current_user_id() );

-- Enable policies by default in Supabase clients (RLS is enforced)

-- ---------------------------
-- 8) Useful utility functions
-- ---------------------------

-- create a function to compute prize split given prize_distribution JSON and total pool
CREATE OR REPLACE FUNCTION fn_compute_prize_pool(total_amount numeric, distribution jsonb) RETURNS jsonb AS $$
DECLARE
  item jsonb;
  arr jsonb := '[]'::jsonb;
  place int;
  pct numeric;
  value numeric;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(distribution) LOOP
    place := (item->>'place')::int;
    pct := (item->>'percent')::numeric;
    value := round((total_amount * pct / 100)::numeric,2);
    arr := arr || jsonb_build_object('place', place, 'percent', pct, 'amount', value);
  END LOOP;
  RETURN arr;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION fn_compute_prize_pool IS 'Computes amount per place given a total pool and distribution specification.';

-- ---------------------------
-- 9) Final notes
-- ---------------------------
-- This migration creates a normalized schema which supports solo and team participants,
-- paid tournaments via transactions, single/double bracket types (storage ready),
-- audit logs, notifications, RLS policies for core access control.

-- Future improvements suggested:
--  - advanced bracket generation that sets round_id and next_match_id pointers
--  - triggers updating tournament status when participant counts or payments change
--  - materialized views for leaderboards and stats
--  - more granular policies for moderators and assistants

-- End of migration
