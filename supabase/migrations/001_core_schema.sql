-- 001_core_schema.sql
-- EGCO — Anna Nagar East | Core PostgreSQL schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.restaurant_settings (
  id text PRIMARY KEY DEFAULT 'egco-anna-nagar-east',
  shop_name text NOT NULL,
  short_mark text NOT NULL,
  tagline text NOT NULL,
  address text NOT NULL,
  phone text,
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  open_time text NOT NULL DEFAULT '07:30',
  close_time text NOT NULL DEFAULT '23:30',
  currency_symbol text NOT NULL DEFAULT '₹',
  loyalty_threshold numeric(10, 2) NOT NULL DEFAULT 600,
  loyalty_program_name text NOT NULL DEFAULT 'EGCO Club',
  staff_auth_paused boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.restaurant_tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  label text NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0 AND capacity <= 16),
  zone text NOT NULL DEFAULT 'indoor',
  x numeric(6, 2) NOT NULL,
  y numeric(6, 2) NOT NULL,
  width numeric(5, 2) NOT NULL,
  depth numeric(5, 2) NOT NULL,
  rotation numeric(6, 2) NOT NULL DEFAULT 0,
  shape text NOT NULL DEFAULT 'rect' CHECK (shape IN ('rect', 'round')),
  aligned_wall text,
  is_locked boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.menu_categories (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  source_brand text NOT NULL CHECK (source_brand IN ('Egg & Kitchen', 'Coffee Bar')),
  description text NOT NULL DEFAULT '',
  image_path text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.menu_items (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  category_id text NOT NULL REFERENCES public.menu_categories(id) ON DELETE CASCADE,
  source_brand text NOT NULL CHECK (source_brand IN ('Egg & Kitchen', 'Coffee Bar')),
  name text NOT NULL,
  short_tag text,
  description text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  dietary text NOT NULL CHECK (dietary IN ('veg', 'egg', 'non-veg')),
  time_window text NOT NULL DEFAULT 'all_day' CHECK (time_window IN ('all_day', 'breakfast', 'lunch_dinner')),
  is_signature boolean NOT NULL DEFAULT false,
  is_combo boolean NOT NULL DEFAULT false,
  is_beverage boolean NOT NULL DEFAULT false,
  in_stock boolean NOT NULL DEFAULT true,
  image_path text NOT NULL,
  addons jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.table_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_code text NOT NULL,
  guest_count integer NOT NULL DEFAULT 2 CHECK (guest_count > 0 AND guest_count <= 20),
  guest_name text,
  guest_phone text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'vacated')),
  seated_at timestamptz NOT NULL DEFAULT now(),
  vacated_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_table_sessions_code_status
  ON public.table_sessions(table_code, status);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  session_id uuid REFERENCES public.table_sessions(id) ON DELETE SET NULL,
  table_code text NOT NULL,
  guest_count integer NOT NULL DEFAULT 2,
  guest_name text,
  guest_phone text,
  notes text,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'in_kitchen', 'delivered')),
  subtotal numeric(10, 2) NOT NULL DEFAULT 0,
  total numeric(10, 2) NOT NULL DEFAULT 0,
  loyalty_unlocked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  delivered_at timestamptz,
  deleted_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_orders_table_status
  ON public.orders(table_code, status) WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON public.orders(created_at DESC);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id text,
  item_name text NOT NULL,
  source_brand text NOT NULL DEFAULT 'Egg & Kitchen',
  category_name text NOT NULL DEFAULT 'Specialty',
  dietary text NOT NULL DEFAULT 'egg' CHECK (dietary IN ('veg', 'egg', 'non-veg')),
  unit_price numeric(10, 2) NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  addons jsonb NOT NULL DEFAULT '[]'::jsonb,
  line_total numeric(10, 2) NOT NULL,
  notes text
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items(order_id);

CREATE TABLE IF NOT EXISTS public.loyalty_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  name text NOT NULL,
  visits integer NOT NULL DEFAULT 1,
  total_spend numeric(12, 2) NOT NULL DEFAULT 0,
  last_visit_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('manager', 'owner')),
  created_at timestamptz NOT NULL DEFAULT now()
);
