# Supabase

Backend for Asanti ERP: Postgres (tables, RLS, RPCs, triggers), Auth, Storage,
Realtime, and Edge Functions. See [PLan.MD §5–§7](../PLan.MD).

## Layout

```
supabase/
├─ config.toml        # local stack config
├─ migrations/        # versioned, forward-only SQL (Phase 1+)
├─ functions/         # Edge Functions (Deno)
│  └─ _shared/        # Zod schemas reused with the frontend
├─ seed.sql           # local dev seed data
└─ tests/             # SQL-level RPC tests
```

## Prerequisites

Install the Supabase CLI: https://supabase.com/docs/guides/cli

```bash
# Windows (scoop)
scoop install supabase
# or via npm (local dev dependency)
npx supabase --version
```

## Common commands

```bash
supabase start          # boot the local stack (Postgres, Auth, Studio, …)
supabase status         # show local URLs + keys
supabase db reset       # re-apply all migrations + seed.sql on a fresh DB
supabase gen types typescript --local > ../apps/web/src/types/supabase.ts
supabase stop
```

> Migrations are **forward-only** — never edit one after it is merged
> (PLan.MD §4). Add a new migration instead.
