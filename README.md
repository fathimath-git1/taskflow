# TaskFlow — Task Management App

A responsive task management application built with **Next.js (App Router)**,
**TypeScript**, **Tailwind CSS**, **shadcn/ui**, and a genuine **REST API**.

## Stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4
- shadcn/ui components (hand-vendored under `components/ui` — see note below)
- **Supabase Auth** for login/signup/logout (`lib/supabase/`, `app/login`,
  `app/signup`, `middleware.ts`)
- REST API implemented as Next.js Route Handlers, backed by **Supabase
  PostgreSQL** (`lib/server/db.ts` + `lib/server/supabase.ts`), protected by
  **Row Level Security** so each user only ever sees their own tasks
- `fetch`-based API client layer, kept separate from UI components

## Getting started

1. Create a Supabase project, then run the SQL in
   `supabase/migrations/001_initial_schema.sql` and then
   `supabase/migrations/002_auth_and_rls.sql`, in that order, against it
   (SQL Editor, or the Supabase CLI) to create the `users`/`tasks` tables,
   seed demo data, add task ownership, and enable Row Level Security.
2. Copy `.env.local.example` to `.env.local` and fill in your project's URL
   and publishable/anon key (Supabase dashboard → Settings → API).
3. In the Supabase dashboard, under Authentication → Providers, confirm
   Email is enabled (it is by default). Decide whether you want "Confirm
   email" on — with it on, new users must click a confirmation link before
   they can log in; with it off, signup logs them in immediately.
4. Install and run:

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — unauthenticated visitors are redirected to
`/login`; once signed in, `/` redirects to `/dashboard`.

```bash
npm run build && npm start   # production build
npm run lint                 # eslint
```

## Authentication

Login and signup live at `/login` and `/signup` and use Supabase Auth
directly from the browser (`supabase.auth.signInWithPassword` /
`supabase.auth.signUp`) via `lib/supabase/client.ts`. Signup stores the
user's full name in `auth.users`' metadata (`options.data.full_name`) and
redirects to `/login` on success.

`middleware.ts` protects every page except `/login` and `/signup`: it
redirects unauthenticated visitors to `/login?redirectTo=<page>`, keeps
signed-in visitors out of the auth pages, and refreshes the session cookie
on every request so refreshing the page doesn't log anyone out. The navbar's
account menu (`components/layout/user-menu.tsx`) shows the signed-in user
and handles logout (`supabase.auth.signOut()`), which also redirects to
`/login`.

## REST API

All task/user data is served by real HTTP endpoints under `app/api/`, backed
by Supabase PostgreSQL. The frontend and API client (`lib/api/*`) never talk
to the Supabase *database* directly — every request still goes through
these REST routes, which call into `lib/server/db.ts`, which queries
Supabase using a per-request client bound to the caller's session (see
`lib/server/supabase.ts`). That file also handles the camelCase (app) ↔
snake_case (database) field mapping, so nothing outside `lib/server/` needs
to know the column names differ.

Every route requires a signed-in user (401 otherwise). `tasks` rows are
scoped per-user by Row Level Security (`auth.uid() = user_id` — see
`supabase/migrations/002_auth_and_rls.sql`), so `GET /api/tasks` only ever
returns the caller's own tasks, and updating/deleting someone else's task
id behaves like a 404. `POST /api/tasks` stamps new tasks with the caller's
user id automatically.

Note: the `users` table (used for the "assigned to" dropdown on a task) is
TaskFlow's own team-directory data, unrelated to Supabase Auth accounts —
`GET /api/users` still returns the same shared list to every signed-in user.

```
GET     /api/tasks              ?search=&status=&priority=&sortBy=&sortDir=&page=&pageSize=
GET     /api/tasks/{id}
POST    /api/tasks
PUT     /api/tasks/{id}
PATCH   /api/tasks/{id}
DELETE  /api/tasks/{id}
GET     /api/users
```

The API base URL is configurable via `NEXT_PUBLIC_API_URL` (see `.env.example`).
Point it at an external backend to swap the built-in API out entirely — the
route shapes above are what `lib/api/tasks.ts` and `lib/api/users.ts` expect.

## Project structure

```
app/
  login/, signup/                           Auth pages (Supabase Auth)
  api/tasks/, api/tasks/[id]/, api/users/   REST route handlers (auth-protected)
  dashboard/                                Stats + recent tasks
  tasks/, tasks/new/, tasks/[id]/, tasks/[id]/edit/
  users/, settings/
components/
  ui/          shadcn/ui primitives
  auth/        auth-shell (shared login/signup card layout)
  dashboard/   stats-card, recent-tasks, skeleton
  tasks/       task-table, task-form, task-filters, badges, delete dialog
  layout/      sidebar, mobile nav (sheet), navbar, app shell, user-menu (logout)
hooks/
  use-current-user.ts   client auth state for the navbar user menu
lib/
  api/         client.ts, tasks.ts, users.ts
  auth/        validation.ts (email/password validation, error messages)
  server/      db.ts (Supabase queries + camelCase/snake_case mapping),
               supabase.ts (per-request, cookie-bound server Supabase client)
  supabase/    client.ts (browser Supabase client, used only for auth)
  types/       task.ts
  task-helpers.ts, utils.ts
middleware.ts  Route protection + session refresh
supabase/
  migrations/  001_initial_schema.sql (tables + seed data),
               002_auth_and_rls.sql (task ownership + Row Level Security)
```

## Note on shadcn/ui

This sandbox's network allowlist doesn't include `ui.shadcn.com`, so the
`shadcn` CLI registry couldn't be reached to scaffold components the usual
way. Every component under `components/ui/` was hand-written to match
standard shadcn/ui source (Radix primitives + `class-variance-authority` +
Tailwind), so behavior and APIs should feel identical to what `shadcn add`
would produce. If you have registry access locally, `npx shadcn@latest add
<component>` will work as normal and safely overwrite these files.

## Design notes

The palette is a deliberate "ink & ledger" theme — slate-indigo primary,
amber accent, forest-green success, brick-red destructive — with a dark
sidebar, rather than a default template look. Stat and date figures use a
tabular monospace treatment for a logbook feel.
