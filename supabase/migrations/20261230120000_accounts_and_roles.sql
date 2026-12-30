-- Classes, user profiles, roles and approval.
-- Run once in the Supabase SQL editor. If any part fails, nothing is saved.
begin;

-- The id is also the order: sort by it.
create table public.classes (
  id smallint primary key,
  name text not null unique check (char_length(name) between 1 and 50)
);

insert into public.classes (id, name) values
  (1, 'JSS1'), (2, 'JSS2'), (3, 'JSS3'), (4, 'SS1'), (5, 'SS2'), (6, 'SS3');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  -- Empty means waiting for approval.
  role text check (role in ('student', 'teacher', 'admin')),
  class_id smallint references public.classes (id),
  created_at timestamptz not null default now(),
  -- "is not distinct from" because a plain "=" would let an empty role keep a class.
  constraint only_students_have_a_class
    check ((role is not distinct from 'student') = (class_id is not null))
);

-- Lock both tables for everyone, including the server's secret key, then open only what is needed.
alter table public.classes enable row level security;
alter table public.profiles enable row level security;

revoke all on public.classes, public.profiles
  from public, anon, authenticated, service_role;

grant select on public.classes, public.profiles to authenticated;
grant update (role, class_id) on public.profiles to authenticated;

-- Skips the rules, because the rules on profiles cannot look inside profiles themselves.
-- Only tells the caller about the caller.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon, authenticated, service_role;
grant execute on function public.is_admin() to authenticated;

create policy "Read own profile, admins read all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Admins set role and class, but stay admin themselves" on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check (
    (select public.is_admin())
    and (id <> (select auth.uid()) or role is not distinct from 'admin')
  );

create policy "Approved people read classes" on public.classes
  for select to authenticated
  using (exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role is not null
  ));

-- Two admins could remove each other at the same moment. This makes the second one fail.
create function public.keep_one_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- One at a time, so the check below sees what the other admin just did.
  perform pg_advisory_xact_lock(hashtext('public.keep_one_admin'));

  if not exists (
    select 1 from public.profiles where role = 'admin' and id <> old.id
  ) then
    raise exception 'The school must keep at least one admin.';
  end if;
  return new;
end;
$$;

revoke all on function public.keep_one_admin() from public, anon, authenticated, service_role;

create trigger keep_one_admin
  before update on public.profiles
  for each row
  when (old.role = 'admin' and new.role is distinct from 'admin')
  execute function public.keep_one_admin();

-- Takes only the name from the sign-up form. A role or class sent by the browser is ignored.
-- A missing or very long name must not block the sign-up, so it is left empty or cut.
create function public.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100));
  return new;
end;
$$;

revoke all on function public.create_profile() from public, anon, authenticated, service_role;

create trigger create_profile
  after insert on auth.users
  for each row execute function public.create_profile();

-- Users who signed up before this migration. They wait for approval too.
insert into public.profiles (id, full_name)
select id, left(trim(coalesce(raw_user_meta_data ->> 'full_name', '')), 100)
from auth.users;

commit;
