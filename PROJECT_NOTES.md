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

Real-world meter coordinates in `src/lib/floorGeometry.ts` — **`8m × (3m Outdoor + 5m Indoor)`** (rotated 90° left / CCW):
- Outer boundary: `A(0, 0)` → `B(8, 0)` → `C(8, 8)` → `D(0, 8)` (`8m × 8m`)
- Solid dividing wall: continuous solid wall at `y = 3.0m` (**no direct indoor↔outdoor passage**)
  - **Outdoor:** `8m × 3m` (`y ∈ [0, 3]`, top) — accessed from the exterior pathways
  - **Indoor:** `8m × 5m` (`y ∈ [3, 8]`, bottom)
- Exterior Full-Length Pathways (`1m` wide, `y ∈ [0, 8]`):
  - **Back Pathway (1m):** `x ∈ [-1, 0]` along the left wall connecting Back Door to Outdoor
  - **Front Pathway (1m):** `x ∈ [8, 9]` along the right wall connecting Main Entrance to Outdoor

Architectural Openings (clean labels, no outer meter clutter):
- **Back Door:** left Indoor wall `(0, 5.5)`
- **Main Entrance:** right Indoor wall `(8, 5.5)`
- **Kitchen Entrance:** bottom Indoor wall `(4.0, 8)`

Fixtures:
- **Rectangular Counter:** `3.15m × 1.75m` (`x ∈ [4.85, 8]`, `y ∈ [6.25, 8]`) filling the bottom-right corner between Kitchen Entrance and Main Entrance (enforced with AABB collision push-out in `clampTableInsideFloor()`).

Initial Seating: **11 tables** (exact shop arrangement locked in `DEFAULT_TABLES` & migration `010`, numbered **`1`–`11`** without moving coordinates): `6` Indoor (`1`–`6`) + `5` Outdoor (`7`–`11`). All 4-person tables are **square (`0.90m × 0.90m`)**. Top toolbar includes **Rotate Entire Map (`0° / 90° / 180° / 270°`, persisted in `localStorage`)** rotating walls, pathways, counter, doors, and tables together with upright labels and rotation-aware pointer drag & arrow nudging. Edit Layout mode includes 1-click **`Renumber 1–N`**.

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
8. `008_update_floorplan_8x8.sql` — Initial `8m × 8m` floorplan layout
9. `009_rotate_floor_90_left_and_1_to_n.sql` — Rotates floorplan 90° left (CCW), makes all 4-person tables square (`0.90m × 0.90m`), and renumbers tables `1`–`12`
10. `010_default_11_tables_exact_shop_layout.sql` — Locks in the user's exact 11 arranged shop tables (`1`–`6` Indoor, `7`–`11` Outdoor, all `0.90m × 0.90m` square) as defaults without changing coordinates

### Opening Hours Enforcement (Google Maps Verified)
- `restaurant_settings` defines `open_time: "07:30"`, `close_time: "23:30"`, `timezone: "Asia/Kolkata"` (`7:30 AM – 11:30 PM IST`).
- `fetchShopSettings()` syncs live open/close hours into `CustomerPortal`, enforcing browse-only closed state across `HeroBanner`, `DishCard`, `SignaturesCarousel`, `DishDetailModal`, and `CartDrawer` via `isShopOpenNow()` and `isItemAvailableInCurrentWindow()`.

### Manager Portal Keyboard Shortcuts (`src/lib/keyboard.ts`)
- Guarded by `isEditableEventTarget()` so shortcuts never trigger while typing inside `<input>`, `<textarea>`, `<select>`, or `contenteditable` fields.
- **Floor Map (`FloorMapTab.tsx`):** Always-on debounced, serialized auto-save (version-guarded with preserved Undo/Redo history & anti-snap-back guards; `Auto-save On` / `Auto-saving...` / `Auto-saved` / `Save failed · Retry` pill) · `Esc` deselects · `Delete`/`Backspace` removes selected unlocked table (Edit mode only; reminds to switch in Live mode) · Arrow keys nudge (`0.25m`, `Shift+Arrow` `0.05m`) · `Ctrl+D` duplicates · `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`) undo/redo · `Ctrl+S` forces immediate save.
- **Kitchen Orders (`KitchenOrdersTab.tsx`):** Click any active or trashed ticket to select · `Esc` deselects · `Delete`/`Backspace` moves active ticket to Order Trash (or permanently deletes selected trashed ticket) · `Enter` advances selected ticket stage · `R` / `Ctrl+Z` restores selected trashed ticket.

### A6 Table QR Print Sheet (`TableQRsTab.tsx` & `src/index.css`)
- Removed translucent CSS radial gradients (`.brand-luxury-surface`) and `oklab` ring utilities that caused a pink/peach cast in Chromium PDF export.
- Added 3 authentic EGCO store color themes (persisted in `localStorage` under `egco_qr_card_theme`): **`Ivory & Yolk`** (default, `#FAF7F2` / `#F4C430` / `#1C1510`), **`Golden Yolk`** (`#F4C430` / `#1C1510`), and **`Deep Espresso`** (`#1C1510` / `#F4C430`).
- Every `.qr-print-card` uses solid full-bleed inline SVG backdrops and a solid SVG table-pill backing so colors export faithfully even when Chrome's *Background graphics* toggle is disabled. Added `.print-reset-shell` on `ManagerPortal` wrappers to keep A6 cards flush at `(0, 0)` with zero raw URL text.

## 3-Tier Persistence Architecture
1. **Tier 1:** Supabase PostgreSQL + Realtime (`postgres_changes`)
2. **Tier 2:** Vite dev server middleware (`/api/orders`, `/api/sessions`, `/api/layout`, `/api/menu` → `.local-dev-store.json`)
3. **Tier 3:** Browser `localStorage` + `BroadcastChannel('egco-pos-sync')`

## Free-Tier Keepalive
- Private Vercel Schedule (`@vercel/schedules`) in `api/db-keepalive.ts`
- Declared under `schedules.supabase-keepalive` in `vercel.json` (`0 */12 * * *`, `Asia/Kolkata`)
- Pings `GET /rest/v1/restaurant_settings?select=id&limit=1` so Supabase never auto-pauses.
