-- RiftHub Admin Extras Migration
-- Adds: categories, banners, app_settings tables

-- categories: game categories / genre tags
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  color text DEFAULT '#6366F1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE categories IS 'Game genre categories for filtering and organization.';
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories (slug);

-- banners: promotional banners shown on home page
CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  image_url text,
  link_url text,
  position integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE banners IS 'Promotional banners for home page carousel.';
CREATE INDEX IF NOT EXISTS idx_banners_active ON banners (is_active, position);

-- app_settings: key-value store for global platform settings
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value jsonb,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE app_settings IS 'Global platform settings as key-value pairs.';

-- Insert default settings
INSERT INTO app_settings (key, value, description) VALUES
  ('platform_name', '"RiftHub"', 'Platform display name'),
  ('maintenance_mode', 'false', 'Enable maintenance mode'),
  ('registration_open', 'true', 'Allow new user registrations'),
  ('max_team_size', '5', 'Maximum players per team'),
  ('entry_fee_enabled', 'true', 'Allow paid tournaments'),
  ('default_currency', '"BRL"', 'Default currency for transactions'),
  ('support_email', '"suporte@rifthub.gg"', 'Support contact email'),
  ('discord_url', '"https://discord.gg/rifthub"', 'Discord server URL')
ON CONFLICT (key) DO NOTHING;

-- RLS for new tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Categories: public read, admin write
CREATE POLICY "categories_select_public" ON categories FOR SELECT USING (true);
CREATE POLICY "categories_admin_write" ON categories FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin')
);

-- Banners: public read active, admin all
CREATE POLICY "banners_select_active" ON banners FOR SELECT USING (is_active = true OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin'));
CREATE POLICY "banners_admin_write" ON banners FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin')
);

-- Settings: admin only
CREATE POLICY "settings_admin_all" ON app_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = current_user_id() AND p.role = 'admin')
);
