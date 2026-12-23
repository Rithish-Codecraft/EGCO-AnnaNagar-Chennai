# WORKS — Project Task Board

**Client:** EGCO — Anna Nagar East  
**Lead:** Project Head  
**Status Key:** `[x]` Done · `[/]` In Progress · `[ ]` Pending / Follow-up

## Completed
- [x] Research EGCO Anna Nagar East identity, hours, cuisines, and menu items
- [x] Provision Supabase project `egco-anna-nagar-east` (`rzyavhodiplyhstofhew`, `ap-south-1`)
- [x] Author & apply PostgreSQL migrations `001`–`006` with `SECURITY DEFINER` RPCs and Realtime
- [x] Seed 14 floor tables, 7 course categories, and 25 authentic EGCO dishes
- [x] Build Customer QR Ordering Portal (`/`) with arrow-driven 3-step flow, Loyalty bar & live Order Tracker
- [x] Build Manager POS/KDS (`/manager`) with 3-column Kanban, independent sorting, audio chime & Order Trash
- [x] Build 2D Interactive Floor Map (`floorGeometry.ts`) with custom angled polygon, drag/snap/rotate, align-to-wall & anti-snap-back guards
- [x] Build Live Menu & 86 Stock Management and A6 Table QR Print Sheet (no raw URL footer)
- [x] Build Owner Executive Analytics Suite (`/owner`) with live KPI ribbon, SVG hourly chart, occupancy matrix, catalog mix & CSV export
- [x] Configure private Vercel Schedule (`@vercel/schedules`) at `api/db-keepalive.ts`

## In Progress
- [/] Generate & optimize remaining studio dish photographs (`scripts/media-manifest.json` — blocked temporarily by image model HTTP 503 capacity after hero + curry-leaves-benedict)
- [/] Complete `npm install`, run `npm run build`, verify RPCs & purge test data
- [/] Deploy live to Vercel, attach Supabase env vars, and verify HTTP 200 across `/`, `/manager`, `/owner`

## Upcoming / Client Handoff
- [ ] Replace placeholder phone number with official EGCO Anna Nagar East landline/WhatsApp if provided
- [ ] Collect actual measured floor dimensions if the cafe remodels outdoor seating
- [ ] Flip `STAFF_AUTH_PAUSED = false` in `src/config/shop.ts` and seed `staff_profiles` once staff accounts are provisioned
- [ ] Link GitHub remote repository and push `main`
