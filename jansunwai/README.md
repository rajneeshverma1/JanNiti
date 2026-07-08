# Jansunwai — Constituency Priority Engine

Real, working Next.js app — not a pitch page. Citizen complaint submission +
MP dashboard, both wired to actual state (localStorage as the demo "backend").

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

## What actually works

- **`/submit`** — real form (`components/ComplaintForm.tsx`): category, ward,
  title, description, language, optional photo/name/phone, client-side
  validation. On submit it computes a live priority score and writes the
  complaint to `localStorage`, then shows a tracking ID.
- **`/dashboard`** — reads the same `localStorage` data:
  - Ranked worklist, sorted by priority score, filterable by category/ward
  - Click any row → side panel shows the **exact reasons** behind that score
    (category weight, duplicate-cluster bonus, silent-zone bonus) — this
    isn't decorative, `lib/scoring.ts` actually computes it
  - Status flow buttons (`submitted → under_review → prioritized →
    in_progress → resolved`) that persist
  - Live Leaflet hotspot map, markers sized/colored by real priority score
  - Stat cards (total / open / silent-zone / resolved) computed from data
  - "Reset demo data" button to restore the seed set

## Where the real logic lives

- `lib/types.ts` — `Complaint` shape, categories, wards (with lat/lng +
  deprivation flag), status labels
- `lib/scoring.ts` — `scoreComplaint()`: deterministic, explainable priority
  scoring (category urgency weight + duplicate-cluster density + silent-zone
  bonus). This is the actual "decision engine" logic, not a mock number.
- `lib/store.ts` — `loadComplaints / addComplaint / updateStatus /
  resetToSeed`, all backed by `localStorage` under key `jansunwai:complaints:v1`

## Honest limitations (so you know what's demo vs real)

- **No backend/database yet** — `localStorage` stands in for a real API.
  Swap `lib/store.ts`'s functions for `fetch()` calls to your Node/Express +
  MongoDB (or Postgres/PostGIS) API once it exists; the function signatures
  are already shaped for that.
- **No auth** — anyone can open `/dashboard`. Add a login gate before a real
  MP office uses this.
- **Photo upload** stores only the filename, not the file — wire real upload
  (S3/Cloudinary/Supabase storage) when the backend exists.
- **Scoring model** is a simple, explainable formula, not ML — intentionally,
  so it's defensible in a public meeting. Upgrade to a learned model later if
  you want, but keep the explanation layer.
