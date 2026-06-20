# Asanti Café & Restaurant — ERP

Production-grade ERP for Asanti Café & Restaurant (Addis Ababa, Ethiopia).

**Stack:** React + TypeScript + Tailwind + Framer Motion · Supabase (Postgres + Auth + Storage + Realtime + Edge Functions)

See [PLan.MD](./PLan.MD) for the full master plan (v2).

## Repository layout

```
asanti-erp/
├─ apps/
│  └─ web/            # React + Vite frontend
├─ supabase/          # migrations, edge functions, seed, SQL tests
└─ .github/workflows/ # CI
```

This is an npm-workspaces monorepo. Install once from the root.

## Getting started

```bash
# 1. Install dependencies (from repo root)
npm install

# 2. Configure environment
cp apps/web/.env.example apps/web/.env.local
#   then fill in Supabase + Sentry values

# 3. Run the web app
npm run dev
```

## Common scripts (run from repo root)

| Script                 | What it does                     |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start the Vite dev server        |
| `npm run build`        | Production build of the web app  |
| `npm run typecheck`    | TypeScript strict typecheck      |
| `npm run lint`         | ESLint                           |
| `npm run format`       | Prettier write                   |
| `npm run format:check` | Prettier check (used in CI)      |
| `npm run test`         | Vitest unit tests                |
| `npm run storybook`    | Run Storybook component workshop |

## Environments

- **local** — Supabase CLI local stack, seeded sample data.
- **staging** — separate Supabase project; deploy on push to `staging`.
- **production** — separate Supabase project; deploy from tagged release only.

Secrets live in `.env.local` (gitignored) and in the host's project settings — never committed.

## Build phases

Development follows the phased plan in [PLan.MD §18](./PLan.MD). Current status:

- [x] **Phase 0 — Foundation & Tooling** (app shell, design system, CI)
- [ ] Phase 1 — Database schema, RLS & Auth
- [ ] Phase 2 — Inventory chain
- [ ] Phase 3 — Recipes & Menu
- [ ] Phase 4 — POS, KDS & Shift
- [ ] Phase 5 — Finance & sub-modules
- [ ] Phase 6 — Reports
- [ ] Phase 7 — Dashboard, realtime & notifications
- [ ] Phase 8 — Team & settings
- [ ] Phase 9 — Hardening
