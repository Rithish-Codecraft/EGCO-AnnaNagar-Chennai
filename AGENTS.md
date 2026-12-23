# AGENTS.md — Repository Guardrails & Conventions

1. **Prevent Floor Drag Snap-Back Race Conditions:**
   Never allow Realtime subscriptions or polling intervals inside `FloorMapTab.tsx` to overwrite `draftTables` when any of these are true:
   - `mode === 'edit' && dirty`
   - `isDraggingRef.current`
   - `isSavingRef.current`
   - `hasPendingLayoutSave()`
   - `Date.now() - lastSavedAtRef.current < 2500`

2. **Database Writes via `SECURITY DEFINER` RPCs Only:**
   RLS intentionally permits public reads (`SELECT`) for the portals and blocks direct client `INSERT`/`UPDATE`/`DELETE`. Always route mutations through the RPCs in `supabase/migrations/003` and `004`.

3. **Dish Photography & Cache Busting:**
   Always pass dish image paths through `withDishImageVersion()` from `src/lib/media.ts`. Store optimized dishes at `800×640` WebP in `public/images/dishes/` and the hero banner at `1600×900` JPG in `public/images/hero-banner.jpg`. Track status in `scripts/media-manifest.json`.

4. **Safe Edits Over Arbitrary Tailwind Hex Classes:**
   Never run blind regex find-and-replace across `bg-[#...]`, `text-[#...]`, or `border-[#...]`. Use structured edits.

5. **Vercel Schedules Rules:**
   Keep `api/db-keepalive.ts` private with `{ "type": "schedule/v1beta" }` as its only trigger. Do not add a rewrite targeting `api/db-keepalive`. Omit `jitter` on Hobby plan.

6. **Print QRs Contract:**
   Keep `@page { size: 105mm 148mm; margin: 0; }` and `.no-print` guards on the shell. Never print raw URL text beneath QR codes on A6 tent cards.

7. **Living Documentation:**
   Keep `README.md`, `PROJECT_NOTES.md`, `WORKS.md`, and `AGENTS.md` updated whenever architecture, live URLs, or workflows change.
