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
- [x] Build 2D Interactive Floor Map (`floorGeometry.ts`) matching exact **`8m × (5m Indoor + 3m Outdoor)`** layout with Back Door, Main Entrance, Kitchen Entrance, Triangular Counter, drag/snap/rotate, align-to-wall & anti-snap-back guards
- [x] Apply `008_update_floorplan_8x8.sql` seeding **12 tables** (`T01`–`T12`: 8 indoor, 4 outdoor) to live Supabase
- [x] Build Live Menu & 86 Stock Management and A6 Table QR Print Sheet (no raw URL footer)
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
