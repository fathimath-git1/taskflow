-- Add RBAC support and link app users to Supabase Auth users.
-- This migration is backward-compatible and preserves existing data.

alter table users
  add column if not exists auth_user_id uuid unique references auth.users (id) on delete set null;

alter table users
  add column if not exists role text not null default 'user';

alter table users
  add constraint if not exists users_role_check check (role in ('admin', 'user'));

create index if not exists users_auth_user_id_idx on users (auth_user_id);

-- Protect the users table with Row Level Security so only admins can manage user profiles.
alter table users enable row level security;

drop policy if exists "Admins can view their own users" on users;
drop policy if exists "Admins can manage users" on users;

create policy "Admins can select users"
  on users for select
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

create policy "Users can select their own profile"
  on users for select
  to authenticated
  using (auth_user_id = auth.uid());

create policy "Users can insert their own profile"
  on users for insert
  to authenticated
  with check (
    auth_user_id = auth.uid() and role = 'user'
  );

create policy "Admins can insert users"
  on users for insert
  to authenticated
  with check (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

create policy "Admins can update users"
  on users for update
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

create policy "Admins can delete users"
  on users for delete
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

-- Update task policies for RBAC based on assignment and admin role.
-- Preserve existing tasks and task data.

drop policy if exists "Users can view their own tasks" on tasks;
drop policy if exists "Users can insert their own tasks" on tasks;
drop policy if exists "Users can update their own tasks" on tasks;
drop policy if exists "Users can delete their own tasks" on tasks;

create policy "Admins can view all tasks"
  on tasks for select
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

create policy "Users can view their own tasks"
  on tasks for select
  to authenticated
  using (
    auth.uid() = user_id
    or (
      assigned_user_id is not null and assigned_user_id = (
        select id from users where auth_user_id = auth.uid()
      )
    )
  );

create policy "Admins can insert tasks"
  on tasks for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can insert tasks"
  on tasks for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Admins can update all tasks"
  on tasks for update
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  )
  with check (true);

create policy "Users can update owned or assigned tasks"
  on tasks for update
  to authenticated
  using (
    auth.uid() = user_id
    or (
      assigned_user_id is not null and assigned_user_id = (
        select id from users where auth_user_id = auth.uid()
      )
    )
  )
  with check (
    auth.uid() = user_id
    or assigned_user_id = (
      select id from users where auth_user_id = auth.uid()
    )
  );

create policy "Admins can delete tasks"
  on tasks for delete
  to authenticated
  using (
    exists (
      select 1 from users u
      where u.auth_user_id = auth.uid() and u.role = 'admin'
    )
  );

create policy "Users can delete their own tasks"
  on tasks for delete
  to authenticated
  using (auth.uid() = user_id);
