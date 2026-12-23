# PROJECT_NOTES — EGCO Anna Nagar East

## Brand Identity & Palette

- **Shop Name:** `EGCO — Anna Nagar East`
- **Short Mark:** `EGCO` (official EGCO restaurant mascot logo stored at `public/images/egco-logo.webp`, `public/images/egco-logo.png`, and `public/favicon.png`, wired via `src/components/BrandMark.tsx`)
- **Hours:** `07:30 – 23:30` (`Asia/Kolkata`)
- **Loyalty Program:** `EGCO Club` — unlocks at `₹600+` combined table bill
- **Typography:** `Fraunces` (editorial serif for display headlines `>=24px`), `Plus Jakarta Sans` (`tabular-nums` for prices, timers, KPIs, UI)
- **Color Palette (Espresso Roast & Golden Yolk):**
  - Deepest Dark: `#1C1510`
  - Primary Brand CTA: `#6B3E26`
  - Secondary Brand / Active: `#9A5B32`
  - Soft Brand Accent: `#D49A45`
  - Light Tint Surface: `#F2DFC4`
  - Ultra-Light Wash: `#FBF5EC`
  - Canvas `#FAF7F2` · Porcelain `#FFFFFF` · Hairline `#E7DFD1` · Burnished Brass `#B5883B`

## 2D Custom Floorplan Geometry

Real-world meter coordinates in `src/lib/floorGeometry.ts` — **`8m × (5m Indoor + 3m Outdoor)`**:
- Outer boundary: `A(0, 0)` → `B(8, 0)` → `C(8, 8)` → `D(0, 8)` (`8m × 8m`)
- Split partition: `x = 5.0m` with open passage (`y = 3.35..4.65m`)
  - **Indoor:** `5m × 8m` (`x ∈ [0, 5]`)
  - **Outdoor:** `3m × 8m` (`x ∈ [5, 8]`)

Architectural Openings (clean labels, no outer meter clutter):
- **Back Door:** centered on the Indoor top edge `(2.5, 0)`
- **Main Entrance:** centered on the Indoor bottom edge `(2.5, 8)`
- **Kitchen Entrance:** centered on the left Indoor wall `(0, 4.0)` opposite the Outdoor section

Fixtures:
- **Rectangular Counter:** `1.75m × 3.15m` (`x ∈ [0, 1.75]`, `y ∈ [4.85, 8]`) filling the corner between Kitchen Entrance and Main Entrance (enforced with AABB collision push-out in `clampTableInsideFloor()`).

Initial Seating: **12 tables** (`T01`–`T12`): `8` Indoor + `4` Outdoor, capacities `2, 4, 6`.

## Infrastructure & Database

- **Supabase Project Name:** `egco-anna-nagar-east`
- **Supabase Project Ref:** `rzyavhodiplyhstofhew`
- **Supabase Region:** `ap-south-1`
- **Supabase URL:** `https://rzyavhodiplyhstofhew.supabase.co`
- **Staff Auth Mode:** `STAFF_AUTH_PAUSED = true` (toggleable in `src/config/shop.ts`; `StaffAuthGate` enforces `manager`/`owner` roles via `staff_profiles` once disabled)
- **GitHub Repository:** https://github.com/Rithish-Codecraft/EGCO-AnnaNagar-Chennai.git
- **Live Vercel URL:** https://egco-anna-nagar-east.vercel.app
- **Menu Catalog Source:** 100% verbatim transcription of the 3 official printed menu photos in `menu/` (**13 courses, 111 items**; Breakfast `Before 12 PM`, Mains `After 12 PM`, Hot 250 ml / Cold 350 ml cans).

### Migrations (`supabase/migrations/`)
1. `001_core_schema.sql` — 9 tables (`restaurant_settings`, `restaurant_tables`, `menu_categories`, `menu_items`, `table_sessions`, `orders`, `order_items`, `loyalty_members`, `staff_profiles`)
2. `002_rls_policies.sql` — RLS enabled; public read on catalog/operational tables, writes gated via RPCs
3. `003_order_and_table_rpcs.sql` — `place_table_order`, `customer_get_table_state`, `update_order_status`, `manage_table_session`, `update_menu_item`
4. `004_floor_and_trash_rpcs.sql` — `save_floor_layout`, `trash_order`, `restore_order`, `permanently_delete_order`, `empty_trashed_orders`, `clear_demo_orders_and_sessions`
5. `005_seed_egco_catalog.sql` — Initial settings, 14 tables & seed structure
6. `006_enable_realtime.sql` — `REPLICA IDENTITY FULL` & `supabase_realtime` publication
7. `007_exact_printed_menu.sql` — Replaces menu catalog completely with the exact **13 categories / 111 items** from `menu/`

## 3-Tier Persistence Architecture
1. **Tier 1:** Supabase PostgreSQL + Realtime (`postgres_changes`)
2. **Tier 2:** Vite dev server middleware (`/api/orders`, `/api/sessions`, `/api/layout`, `/api/menu` → `.local-dev-store.json`)
3. **Tier 3:** Browser `localStorage` + `BroadcastChannel('egco-pos-sync')`

## Free-Tier Keepalive
- Private Vercel Schedule (`@vercel/schedules`) in `api/db-keepalive.ts`
- Declared under `schedules.supabase-keepalive` in `vercel.json` (`0 */12 * * *`, `Asia/Kolkata`)
- Pings `GET /rest/v1/restaurant_settings?select=id&limit=1` so Supabase never auto-pauses.
