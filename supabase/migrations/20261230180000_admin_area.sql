-- What admins may do with visit requests, messages and people.
-- Run once in the Supabase SQL editor, after 20261230120000_accounts_and_roles.sql.
-- If any part fails, nothing is saved.
begin;

-- Admins read and delete them, and change one column only. Everyone else who is logged in gets no rows.
grant select, delete, update (status) on public.visit_requests to authenticated;
grant select, delete, update (handled) on public.contact_messages to authenticated;

create policy "Admins read visit requests" on public.visit_requests
  for select to authenticated using ((select public.is_admin()));
create policy "Admins change visit requests" on public.visit_requests
  for update to authenticated using ((select public.is_admin()));
create policy "Admins delete visit requests" on public.visit_requests
  for delete to authenticated using ((select public.is_admin()));

create policy "Admins read messages" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "Admins change messages" on public.contact_messages
  for update to authenticated using ((select public.is_admin()));
create policy "Admins delete messages" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

-- The update rule on profiles already lets only admins through, so nobody can change their own name.
grant update (full_name) on public.profiles to authenticated;

-- Everyone's profile with their email. Skips the rules, because emails are kept in auth.users,
-- which nobody may read. So it checks for itself: anyone but an admin gets no rows.
create function public.people(search text default '')
returns table (
  id uuid,
  full_name text,
  email text,
  email_confirmed boolean,
  role text,
  class_id smallint,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.full_name, u.email::text, u.email_confirmed_at is not null, p.role, p.class_id, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  where (select public.is_admin())
    -- strpos, not like, so % and _ are ordinary letters.
    and (strpos(lower(p.full_name), lower(search)) > 0 or strpos(lower(u.email), lower(search)) > 0);
$$;

revoke all on function public.people(text) from public, anon, authenticated, service_role;
grant execute on function public.people(text) to authenticated;

commit;
