# WORKS — Project Task Board

**Client:** EGCO — Anna Nagar East  
**Lead:** Project Head  
**Status Key:** `[x]` Done · `[/]` In Progress · `[ ]` Pending / Follow-up

## Completed
- [x] Research EGCO Anna Nagar East identity, hours, and official printed menu photos (`menu/`)
- [x] Provision Supabase project `egco-anna-nagar-east` (`rzyavhodiplyhstofhew`, `ap-south-1`)
- [x] Author & apply PostgreSQL migrations `001`–`007` with `SECURITY DEFINER` RPCs and Realtime
- [x] Replace menu catalog with exact **13-course / 111-item official printed EGCO menu** (Food, Beverage & Christmas Menu, `Before 12 PM` / `After 12 PM` windows, exact ₹ prices & add-ons)
- [x] Refine EGCO favicon & QR badge SVG monogram with signature round dark glasses mascot
- [x] Build Customer QR Ordering Portal (`/`) with arrow-driven 3-step flow, Loyalty bar & live Order Tracker
- [x] Build Manager POS/KDS (`/manager`) with 3-column Kanban, independent sorting, audio chime & Order Trash
- [x] Build 2D Interactive Floor Map (`floorGeometry.ts`) matching exact **`8m × (3m Outdoor + 5m Indoor)`** layout with **Rotate Entire Map (`0° / 90° / 180° / 270°`, upright labels & rotation-aware drag/nudge)**, solid Indoor/Outdoor dividing wall (no direct passage), full-length **`1m` Front & Back Pathways**, Back Door, Main Entrance, Kitchen Entrance, Rectangular Counter (`3.15m × 1.75m`), square 4-seat tables (`0.90m × 0.90m`), drag/snap/rotate, align-to-wall, 1-click `Renumber 1–N`, always-on serialized **Auto-Save**, and anti-snap-back guards
- [x] Apply `008_update_floorplan_8x8.sql`, `009_rotate_floor_90_left_and_1_to_n.sql`, and `010_default_11_tables_exact_shop_layout.sql` locking the user's exact **11 arranged shop tables** numbered **`1`–`11`** (`1`–`6` indoor, `7`–`11` outdoor) to live Supabase via `save_floor_layout` RPC without changing locations
- [x] Enforce Google Maps open/close hours (**`7:30 AM – 11:30 PM IST`**) across the entire Customer Portal menu, dish modal, cart checkout, and hero status pill (synced from live `restaurant_settings`)
- [x] Add Windows keyboard shortcut support (`Delete`/`Backspace`, `Enter`, `Escape`, `Ctrl+Z`/`Ctrl+Y`, `Ctrl+D`, `Ctrl+S`, Arrow nudge, `R` restore) guarded by `isEditableEventTarget()` across Manager Floor Map & KDS Order Trash
- [x] Build Live Menu & 86 Stock Management and print-safe A6 Table QR Print Sheet with 3 authentic EGCO store color themes (`Ivory & Yolk`, `Golden Yolk`, `Deep Espresso`), solid SVG PDF backdrops (eliminating pink radial-gradient PDF cast), `.print-reset-shell` alignment, and zero raw URL footer
- [x] Build Owner Executive Analytics Suite (`/owner`) with live KPI ribbon, SVG hourly chart, occupancy matrix, catalog mix & CSV export
- [x] Configure private Vercel Schedule (`@vercel/schedules`) at `api/db-keepalive.ts`
- [x] Optimize 26 local images (`hero-banner.jpg` `1600×900` + 25 `800×640` WebP dish images) tracked in `scripts/media-manifest.json`
- [x] Run clean production build (`tsc -b && vite build`), verify RPCs & purge all test orders (`0` orders, `0` sessions)
- [x] Push `main` to GitHub (`https://github.com/Rithish-Codecraft/EGCO-AnnaNagar-Chennai.git`)
- [x] Deploy live to Vercel (`https://egco-anna-nagar-east.vercel.app`) with Supabase env vars configured

## Upcoming / Client Handoff
- [ ] Optional: Regenerate remaining non-studio dish photos via `image-generator` once image quota resets (tracked via `source` in `scripts/media-manifest.json`)
- [ ] Optional: Install the Vercel GitHub App (`https://github.com/apps/vercel`) for automatic deploy-on-push from `EGCO-AnnaNagar-Chennai`
- [ ] Replace placeholder phone number with official EGCO Anna Nagar East landline/WhatsApp if provided
- [ ] Collect actual measured floor dimensions if the cafe remodels outdoor seating
- [ ] Flip `STAFF_AUTH_PAUSED = false` in `src/config/shop.ts` and seed `staff_profiles` once staff accounts are provisioned
