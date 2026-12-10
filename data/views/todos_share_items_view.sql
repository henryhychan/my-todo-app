
-- security_invoker: apply the caller's RLS policies (see data/policy/setup_rls_policy.sql)
create view public.todos_share_items_view with (security_invoker = true) as (
  select 
    i.id,
    i.created_at,
    i.list_id,
    i.name,
    i.description,
    i.url,
    i.tags,
    i.image_url,
    i.checked,
    l.name as list_name,
    l.list_owner,
    l.share_to,
    l.share_level
  FROM 
    public.todos_items i join public.todos_share_list_view l 
    on i.list_id = l.list_id
);
