BEGIN;

-- Helper function to check whether the logged-in Auth user is an admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.users
        WHERE auth_user_id = auth.uid()
          AND role = 'admin'
    );
$$;


-- Remove old task policies
DROP POLICY IF EXISTS "Users can view their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can insert their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can update their own tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can delete their own tasks" ON public.tasks;

DROP POLICY IF EXISTS "Admins can view all tasks" ON public.tasks;
DROP POLICY IF EXISTS "Admins can insert tasks" ON public.tasks;
DROP POLICY IF EXISTS "Admins can update all tasks" ON public.tasks;
DROP POLICY IF EXISTS "Admins can delete tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can view assigned tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can update assigned tasks" ON public.tasks;


-- Make sure RLS is enabled
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;


-- ==========================================
-- ADMIN
-- ==========================================

CREATE POLICY "Admins can view all tasks"
ON public.tasks
FOR SELECT
TO authenticated
USING (
    public.is_admin()
);


CREATE POLICY "Admins can insert tasks"
ON public.tasks
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_admin()
);


CREATE POLICY "Admins can update all tasks"
ON public.tasks
FOR UPDATE
TO authenticated
USING (
    public.is_admin()
)
WITH CHECK (
    public.is_admin()
);


CREATE POLICY "Admins can delete tasks"
ON public.tasks
FOR DELETE
TO authenticated
USING (
    public.is_admin()
);


-- ==========================================
-- NORMAL USERS
-- ==========================================

-- Users can see only tasks assigned to them.
CREATE POLICY "Users can view assigned tasks"
ON public.tasks
FOR SELECT
TO authenticated
USING (
    NOT public.is_admin()
    AND assigned_user_id = (
        SELECT id
        FROM public.users
        WHERE auth_user_id = auth.uid()
    )
);


-- Users can update their assigned tasks.
CREATE POLICY "Users can update assigned tasks"
ON public.tasks
FOR UPDATE
TO authenticated
USING (
    NOT public.is_admin()
    AND assigned_user_id = (
        SELECT id
        FROM public.users
        WHERE auth_user_id = auth.uid()
    )
)
WITH CHECK (
    NOT public.is_admin()
    AND assigned_user_id = (
        SELECT id
        FROM public.users
        WHERE auth_user_id = auth.uid()
    )
);


COMMIT;