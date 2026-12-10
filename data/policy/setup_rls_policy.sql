-- Row Level Security (RLS) for the To-Do app.
--
-- Run this whole file in the Supabase SQL editor. It is safe to run more than once:
-- it first drops the old "using (true)" policies (and its own policies), then recreates them.
--
-- Access levels (same numbers as src/utils/constants.js):
--   0 = no access, 1 = view, 2 = edit, 3 = all (including deleting items)
--   The list owner always has level 3 and is the ONLY one who can rename/delete
--   the list or change who it is shared with.
--
-- Requires Postgres 15+ (for views with security_invoker).

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Helper functions
--    The todos_list policy needs to look at todos_share, and the todos_share
--    policy needs to look at todos_list. Querying the other table directly inside
--    a policy re-triggers that table's policy -> "infinite recursion detected in policy".
--    SECURITY DEFINER functions run as their owner and skip RLS, which breaks the loop.
--    They only answer questions about the CURRENT user (auth.uid()).
-- ---------------------------------------------------------------------------

create or replace function public.is_list_owner(p_list_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.todos_list l
        where l.id = p_list_id
          and l.user_id = auth.uid()
    );
$$;

create or replace function public.list_access_level(p_list_id bigint)
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
    select (case
        when public.is_list_owner(p_list_id) then 3
        else coalesce((
            select max(s.share_level)
            from public.todos_share s
            where s.list_id = p_list_id
              and s.share_to = auth.uid()
        ), 0)
    end)::smallint;
$$;

-- ---------------------------------------------------------------------------
-- 2. Make sure RLS is switched on (policies are ignored while RLS is disabled)
-- ---------------------------------------------------------------------------
alter table public.todos_users enable row level security;
alter table public.todos_list  enable row level security;
alter table public.todos_items enable row level security;
alter table public.todos_share enable row level security;

-- ---------------------------------------------------------------------------
-- 3. Remove the old policies that allowed every logged-in user to do everything
-- ---------------------------------------------------------------------------
drop policy if exists "Enable read access for authenticated"   on public.todos_users;
drop policy if exists "Enable update access for authenticated" on public.todos_users;
drop policy if exists "Enable insert access for authenticated" on public.todos_users;
drop policy if exists "Enable delete access for authenticated" on public.todos_users;

drop policy if exists "Enable read access for authenticated"   on public.todos_list;
drop policy if exists "Enable update access for authenticated" on public.todos_list;
drop policy if exists "Enable insert access for authenticated" on public.todos_list;
drop policy if exists "Enable delete access for authenticated" on public.todos_list;

drop policy if exists "Enable read access for authenticated"   on public.todos_items;
drop policy if exists "Enable update access for authenticated" on public.todos_items;
drop policy if exists "Enable insert access for authenticated" on public.todos_items;
drop policy if exists "Enable delete access for authenticated" on public.todos_items;

drop policy if exists "Enable read access for authenticated"   on public.todos_share;
drop policy if exists "Enable update access for authenticated" on public.todos_share;
drop policy if exists "Enable insert access for authenticated" on public.todos_share;
drop policy if exists "Enable delete access for authenticated" on public.todos_share;

-- ---------------------------------------------------------------------------
-- 4. todos_users
-- ---------------------------------------------------------------------------
drop policy if exists "todos_users: read all"   on public.todos_users;
drop policy if exists "todos_users: insert own" on public.todos_users;
drop policy if exists "todos_users: update own" on public.todos_users;
drop policy if exists "todos_users: delete own" on public.todos_users;

-- NOTE: every logged-in user can still read every name/email. The "share by email"
-- lookup (getUserByEmail) and the share list (todos_share_view) need this today.
-- A tighter option later: a SECURITY DEFINER function that returns only the
-- user_id for one exact email address.
create policy "todos_users: read all" on public.todos_users
    for select to authenticated
    using (true);

create policy "todos_users: insert own" on public.todos_users
    for insert to authenticated
    with check (user_id = auth.uid());

create policy "todos_users: update own" on public.todos_users
    for update to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());

create policy "todos_users: delete own" on public.todos_users
    for delete to authenticated
    using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. todos_list — visible to the owner and to people it is shared with;
--    only the owner can change or delete it
-- ---------------------------------------------------------------------------
drop policy if exists "todos_list: read own or shared" on public.todos_list;
drop policy if exists "todos_list: insert own"         on public.todos_list;
drop policy if exists "todos_list: update own"         on public.todos_list;
drop policy if exists "todos_list: delete own"         on public.todos_list;

create policy "todos_list: read own or shared" on public.todos_list
    for select to authenticated
    using (public.list_access_level(id) > 0);

create policy "todos_list: insert own" on public.todos_list
    for insert to authenticated
    with check (user_id = auth.uid());

create policy "todos_list: update own" on public.todos_list
    for update to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());

create policy "todos_list: delete own" on public.todos_list
    for delete to authenticated
    using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 6. todos_share — the list owner manages shares; a user can see their own share
-- ---------------------------------------------------------------------------
drop policy if exists "todos_share: read own or owner" on public.todos_share;
drop policy if exists "todos_share: owner insert"      on public.todos_share;
drop policy if exists "todos_share: owner update"      on public.todos_share;
drop policy if exists "todos_share: owner delete"      on public.todos_share;

create policy "todos_share: read own or owner" on public.todos_share
    for select to authenticated
    using (share_to = auth.uid() or public.is_list_owner(list_id));

create policy "todos_share: owner insert" on public.todos_share
    for insert to authenticated
    with check (public.is_list_owner(list_id));

create policy "todos_share: owner update" on public.todos_share
    for update to authenticated
    using (public.is_list_owner(list_id))
    with check (public.is_list_owner(list_id));

create policy "todos_share: owner delete" on public.todos_share
    for delete to authenticated
    using (public.is_list_owner(list_id));

-- ---------------------------------------------------------------------------
-- 7. todos_items — follows the access level of the list the item belongs to
--    (matches the UI: view >= 1, add/edit >= 2, delete >= 3)
-- ---------------------------------------------------------------------------
drop policy if exists "todos_items: read with view access"   on public.todos_items;
drop policy if exists "todos_items: insert with edit access" on public.todos_items;
drop policy if exists "todos_items: update with edit access" on public.todos_items;
drop policy if exists "todos_items: delete with all access"  on public.todos_items;

create policy "todos_items: read with view access" on public.todos_items
    for select to authenticated
    using (public.list_access_level(list_id) >= 1);

create policy "todos_items: insert with edit access" on public.todos_items
    for insert to authenticated
    with check (public.list_access_level(list_id) >= 2);

create policy "todos_items: update with edit access" on public.todos_items
    for update to authenticated
    using (public.list_access_level(list_id) >= 2)
    with check (public.list_access_level(list_id) >= 2);

create policy "todos_items: delete with all access" on public.todos_items
    for delete to authenticated
    using (public.list_access_level(list_id) >= 3);

-- ---------------------------------------------------------------------------
-- 8. Views — by default a Postgres view runs with its OWNER's rights, which
--    silently skips the RLS policies above. security_invoker makes the view
--    run with the rights of the user who is querying it.
-- ---------------------------------------------------------------------------
alter view public.todos_share_list_view  set (security_invoker = true);
alter view public.todos_share_items_view set (security_invoker = true);
alter view public.todos_share_view       set (security_invoker = true);

COMMIT;
