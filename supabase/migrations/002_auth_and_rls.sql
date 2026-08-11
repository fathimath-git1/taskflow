-- TaskFlow auth + Row Level Security
--
-- Adds task ownership (tasks.user_id -> auth.users) and Row Level Security
-- policies so each authenticated user can only see and modify their own
-- tasks. Run this against your Supabase project (SQL Editor, or
-- `supabase db push` / `supabase migration up`) *after* 001_initial_schema.sql
-- and after Supabase Auth is set up (it always is, by default, on every
-- Supabase project).
--
-- Note: `users` (team-directory / "assigned to" data from 001) is left
-- alone here — it's unrelated to auth.users and isn't accessed directly
-- from the browser, so it doesn't need RLS for this feature to be secure.
-- `tasks` is the table Login/Signup users actually own, so that's what
-- gets locked down.

-- OWNERSHIP --------------------------------------------------------------

alter table tasks
  add column if not exists user_id uuid references auth.users (id) on delete cascade;

-- New tasks are stamped with the creator's id automatically if the app
-- ever inserts a row without setting it explicitly (the API route also
-- sets it explicitly — see lib/server/db.ts createTask — so this is a
-- safety net, not the primary mechanism).
alter table tasks
  alter column user_id set default auth.uid();

create index if not exists tasks_user_id_idx on tasks (user_id);

-- ROW LEVEL SECURITY -------------------------------------------------------
-- Do NOT disable RLS. These policies are the only thing standing between
-- one signed-in user's tasks and another's, since the app talks to
-- Supabase using the public anon/publishable key.

alter table tasks enable row level security;

create policy "Users can view their own tasks"
  on tasks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on tasks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on tasks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on tasks for delete
  to authenticated
  using (auth.uid() = user_id);

-- EXISTING DEMO DATA ---------------------------------------------------
-- The 14 seed tasks from 001_initial_schema.sql predate auth and have no
-- owner (user_id is null), so the policies above make them invisible to
-- everyone — not a security hole, just orphaned rows. Once you've created
-- your first account, you can either:
--
--   1. Claim them for yourself (replace the email):
--        update tasks set user_id = (select id from auth.users where email = 'you@example.com')
--        where user_id is null;
--
--   2. Or delete them and start fresh:
--        delete from tasks where user_id is null;
