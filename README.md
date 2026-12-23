# EGCO — Anna Nagar East | QR Table Ordering, POS/KDS, Floor Map & Analytics

Production-grade hospitality SPA for **EGCO — Anna Nagar East** (*Eggs & Specialty Coffee · All-Day Cafe & Continental Kitchen*), located at No. 18/81, F Block, 2nd Main Road, Anna Nagar East, Chennai – 600102.

- **Live Production URL:** https://egco-anna-nagar-east.vercel.app
- **GitHub Repository:** https://github.com/Rithish-Codecraft/EGCO-AnnaNagar-Chennai.git
- **Catalog:** Exact **13-course, 111-item** official printed EGCO menu (Food, Beverage & Christmas Menu) transcribed exclusively from `menu/`.

## Portals

| Route | Portal | Purpose |
| :--- | :--- | :--- |
| `/` | **Customer QR Ordering** | Deep-linked (`?table=XX`), guided 3-step ordering flow, Chef's Signatures, course browsing, EGCO Club loyalty at ₹600+, live 3-stage Order Tracker. |
| `/manager` | **Manager POS / KDS & Floor Map** | Desktop POS shell with 3-column KDS Kanban, per-column sorting, Order Trash, 2D custom-polygon drag-and-drop Floor Map, live Menu & 86 Stock control, and A6 Table QR print sheet. |
| `/owner` | **Owner Executive Analytics** | Gross revenue hero ribbon, live Occupancy Matrix, inline SVG hourly revenue & guest arrival chart, Brand/Category mix, Top Selling Dishes, Dining Log, and CSV export. |

## Tech Stack

- **Frontend:** Vite 6 + React 19 + TypeScript + Tailwind CSS v4
- **Icons & QR:** `lucide-react`, `qrcode.react` (high error-correction with centered EGCO SVG monogram)
- **Backend & Realtime:** Supabase PostgreSQL (`rzyavhodiplyhstofhew`) + Realtime `postgres_changes` + `SECURITY DEFINER` RPCs
- **Deployment & Keepalive:** Vercel SPA + private `@vercel/schedules` keepalive (`api/db-keepalive.ts`) running every 12 hours (`Asia/Kolkata`)

## Local Development

```bash
npm install
npm run dev
```

Useful testing query parameters on `/`:
- `/?table=T05` — Simulate scanning Table T05's QR card
- `/?time=08:30` — Preview Breakfast menu window
- `/?time=02:00` — Preview Closed-Hours popup

## Production Build

```bash
npm run build
```

## Documentation

- [PROJECT_NOTES.md](./PROJECT_NOTES.md) — Architecture, branding tokens, Supabase schema, RPC catalog & live URLs.
- [WORKS.md](./WORKS.md) — Task board for Project Head and collaborating developers.
- [AGENTS.md](./AGENTS.md) — Repo conventions and engineering guardrails.
