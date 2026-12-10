drop view public.todos_share_view;

-- security_invoker: apply the caller's RLS policies (see data/policy/setup_rls_policy.sql)
create view public.todos_share_view with (security_invoker = true) as (
  select
    s.id,
    s.list_id,
    s.share_to,
    u.name as share_to_user,
    u.email as share_to_email,
    s.share_level
  from
    public.todos_share s left join public.todos_users u
    on s.share_to = u.user_id
);