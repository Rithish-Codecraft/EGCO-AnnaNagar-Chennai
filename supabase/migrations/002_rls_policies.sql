-- 002_rls_policies.sql
-- Enable Row Level Security across all tables.
-- Reads are allowed for the SPA portals; all writes/deletes flow through SECURITY DEFINER RPCs.

ALTER TABLE public.restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.table_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read restaurant_settings" ON public.restaurant_settings;
CREATE POLICY "Public read restaurant_settings"
  ON public.restaurant_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read restaurant_tables" ON public.restaurant_tables;
CREATE POLICY "Public read restaurant_tables"
  ON public.restaurant_tables FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read menu_categories" ON public.menu_categories;
CREATE POLICY "Public read menu_categories"
  ON public.menu_categories FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read menu_items" ON public.menu_items;
CREATE POLICY "Public read menu_items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read table_sessions" ON public.table_sessions;
CREATE POLICY "Public read table_sessions"
  ON public.table_sessions FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read orders" ON public.orders;
CREATE POLICY "Public read orders"
  ON public.orders FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read order_items" ON public.order_items;
CREATE POLICY "Public read order_items"
  ON public.order_items FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read loyalty_members" ON public.loyalty_members;
CREATE POLICY "Public read loyalty_members"
  ON public.loyalty_members FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Users read own staff_profile" ON public.staff_profiles;
CREATE POLICY "Users read own staff_profile"
  ON public.staff_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
