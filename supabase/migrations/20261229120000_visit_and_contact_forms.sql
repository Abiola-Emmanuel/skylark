-- Visit requests, contact messages, and the count that limits repeat sends.
-- Run once in the Supabase SQL editor. If any part fails, nothing is saved.
begin;

create table public.visit_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  email text not null check (char_length(email) between 3 and 254),
  visit_date date not null check (extract(isodow from visit_date) <= 5),
  class_of_interest text not null check (char_length(class_of_interest) between 1 and 50),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'completed', 'cancelled'))
);

create table public.contact_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  message text not null check (char_length(message) between 1 and 3000),
  handled boolean not null default false
);

-- One row per send. Holds a keyed hash, never the address itself.
create table public.form_sends (
  sender_hash text not null check (char_length(sender_hash) = 64),
  sent_at timestamptz not null default now()
);

-- Row level security with no policies: only our server's secret key gets in.
alter table public.visit_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.form_sends enable row level security;

revoke all on public.visit_requests, public.contact_messages, public.form_sends
  from public, anon, authenticated;

grant select, insert, update, delete
  on public.visit_requests, public.contact_messages, public.form_sends
  to service_role;

-- Counts a send and answers true, or answers false when this sender already has 20 in the last hour.
create function public.count_form_send(sender text)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- One at a time, so sends made at the same moment cannot slip past the limit.
  lock table public.form_sends in share row exclusive mode;

  delete from public.form_sends where sent_at <= now() - interval '1 hour';

  if (select count(*) from public.form_sends where sender_hash = sender) >= 20 then
    return false;
  end if;

  insert into public.form_sends (sender_hash) values (sender);
  return true;
end;
$$;

revoke all on function public.count_form_send(text) from public, anon, authenticated;
grant execute on function public.count_form_send(text) to service_role;

commit;
