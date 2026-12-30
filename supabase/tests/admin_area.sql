-- Tries to break every rule in the admin area migration, as each kind of user.
-- Run the whole file in the Supabase SQL editor, after the migration. The first row is the total.
-- Everything is undone at the end: no user, request, message or change is kept.
begin;

-- Runs one command as one person, undoes it, and says what happened:
-- "N rows" when the database allowed it, or the error code when it refused.
-- 42501 = no permission, 23514 = breaks a table rule, P0001 = our own error message.
create function pg_temp.attempt(who text, command text)
returns text
language plpgsql
as $$
declare
  owner_role text := current_user;
  person uuid := case who
    when 'waiting'     then '00000000-0000-4000-a000-000000000001'
    when 'student'     then '00000000-0000-4000-a000-000000000002'
    when 'teacher'     then '00000000-0000-4000-a000-000000000003'
    when 'admin'       then '00000000-0000-4000-a000-000000000004'
  end;
  row_total bigint;
  answer text;
begin
  perform set_config('request.jwt.claims',
    case when person is null then '{"role":"anon"}'
      else json_build_object('sub', person, 'role', 'authenticated')::text end, true);

  if who = 'visitor' then
    set local role anon;
  elsif who = 'secret key' then
    set local role service_role;
  elsif person is not null then
    set local role authenticated;
  elsif who <> 'database owner' then
    raise exception 'Unknown person: %', who;
  end if;

  begin
    execute command;
    get diagnostics row_total = row_count;
    raise exception using errcode = 'UNDO1';
  exception
    when sqlstate 'UNDO1' then answer := row_total || ' rows';
    when others then answer := sqlstate;
  end;

  execute format('set local role %I', owner_role);
  return answer;
end;
$$;

-- Fake users. The waiting person has not confirmed their email.
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-4000-a000-000000000001', 'waiting@skylark-test.invalid', null, '{"full_name": "Fake Waiting"}'),
  ('00000000-0000-4000-a000-000000000002', 'student@skylark-test.invalid', now(), '{"full_name": "Fake 100% Student"}'),
  ('00000000-0000-4000-a000-000000000003', 'teacher@skylark-test.invalid', now(), '{"full_name": "Fake Teacher"}'),
  ('00000000-0000-4000-a000-000000000004', 'admin@skylark-test.invalid', now(), '{"full_name": "Fake Admin"}');

update public.profiles set role = 'student', class_id = 1 where id = '00000000-0000-4000-a000-000000000002';
update public.profiles set role = 'teacher' where id = '00000000-0000-4000-a000-000000000003';
update public.profiles set role = 'admin' where id = '00000000-0000-4000-a000-000000000004';

insert into public.visit_requests (name, phone, email, visit_date, class_of_interest)
values ('Fake Parent', '0800 000 0000', 'parent@skylark-test.invalid', '2027-01-04', 'JSS1');
insert into public.contact_messages (name, email, message)
values ('Fake Parent', 'parent@skylark-test.invalid', 'Fake message');

with checks (who, tries_to, command, expected) as (
  values
    ('database owner', 'find a table with row level security off',
      $$select 1 from pg_class where oid in ('public.visit_requests'::regclass, 'public.contact_messages'::regclass)
        and not relrowsecurity$$, '0 rows'),
    ('database owner', 'find people() without an empty search_path',
      $$select 1 from pg_proc where oid = 'public.people(text)'::regprocedure
        and not coalesce('search_path=""' = any (proconfig), false)$$, '0 rows'),

  -- Admin
    ('admin', 'read all visit requests', 'select 1 from public.visit_requests',
      (select count(*) from public.visit_requests) || ' rows'),
    ('admin', 'change the status of a visit request',
      $$update public.visit_requests set status = 'confirmed' where email = 'parent@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'save a status that does not exist',
      $$update public.visit_requests set status = 'lost' where email = 'parent@skylark-test.invalid'$$, '23514'),
    ('admin', 'delete a visit request',
      $$delete from public.visit_requests where email = 'parent@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'read all messages', 'select 1 from public.contact_messages',
      (select count(*) from public.contact_messages) || ' rows'),
    ('admin', 'mark a message as handled',
      $$update public.contact_messages set handled = true where email = 'parent@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'delete a message',
      $$delete from public.contact_messages where email = 'parent@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'read everyone with their email', 'select 1 from public.people()',
      (select count(*) from public.profiles) || ' rows'),
    ('admin', 'see that an email is confirmed',
      $$select 1 from public.people('student@skylark-test.invalid') where email_confirmed$$, '1 rows'),
    ('admin', 'see that an email is not confirmed',
      $$select 1 from public.people('waiting@skylark-test.invalid') where not email_confirmed$$, '1 rows'),
    ('admin', 'search by part of a name, in capitals',
      $$select 1 from public.people('100% STUD') where email like '%@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'search for % and get only names that have it',
      $$select 1 from public.people('%') where email like '%@skylark-test.invalid'$$, '1 rows'),
    ('admin', 'correct a person''s name',
      $$update public.profiles set full_name = 'Right Name' where id = '00000000-0000-4000-a000-000000000002'$$, '1 rows'),
    ('admin', 'save a name that is too long',
      $$update public.profiles set full_name = repeat('a', 101) where id = '00000000-0000-4000-a000-000000000002'$$, '23514'),

  -- Visitors who are not logged in, and the server's secret key
    ('visitor', 'read visit requests', 'select 1 from public.visit_requests', '42501'),
    ('visitor', 'change visit requests', $$update public.visit_requests set status = 'cancelled'$$, '42501'),
    ('visitor', 'delete visit requests', 'delete from public.visit_requests', '42501'),
    ('visitor', 'read messages', 'select 1 from public.contact_messages', '42501'),
    ('visitor', 'change messages', 'update public.contact_messages set handled = true', '42501'),
    ('visitor', 'delete messages', 'delete from public.contact_messages', '42501'),
    ('visitor', 'read emails', 'select 1 from public.people()', '42501'),
    ('visitor', 'change names', $$update public.profiles set full_name = 'Changed'$$, '42501'),
    ('secret key', 'read emails', 'select 1 from public.people()', '42501'),
    ('secret key', 'change names', $$update public.profiles set full_name = 'Changed'$$, '42501')

  -- The same attacks by everyone who is logged in but not an admin
  union all
  select person, tries_to, command, '0 rows'
  from (values ('waiting'), ('student'), ('teacher')) people (person),
    (values
      ('read visit requests', 'select 1 from public.visit_requests'),
      ('change visit requests', $$update public.visit_requests set status = 'cancelled'$$),
      ('delete visit requests', 'delete from public.visit_requests'),
      ('read messages', 'select 1 from public.contact_messages'),
      ('change messages', 'update public.contact_messages set handled = true'),
      ('delete messages', 'delete from public.contact_messages'),
      ('read emails', 'select 1 from public.people()'),
      ('read their own email', 'select 1 from public.people() where id = auth.uid()'),
      ('change their own name', $$update public.profiles set full_name = 'Changed' where id = auth.uid()$$),
      ('change everyone''s name', $$update public.profiles set full_name = 'Changed'$$)
    ) attacks (tries_to, command)

  -- Things nobody may do through the site, not even an admin
  union all
  select person, tries_to, command, '42501'
  from (values ('visitor'), ('waiting'), ('student'), ('teacher'), ('admin')) people (person),
    (values
      ('change what a parent wrote', $$update public.visit_requests set note = 'Changed'$$),
      ('change the date of a visit', $$update public.visit_requests set visit_date = '2027-01-05'$$),
      ('change a message', $$update public.contact_messages set message = 'Changed'$$),
      ('add a visit request', $$insert into public.visit_requests (name, phone, email, visit_date, class_of_interest)
        values ('X', '0800 000 0000', 'x@skylark-test.invalid', '2027-01-04', 'JSS1')$$),
      ('add a message', $$insert into public.contact_messages (name, email, message)
        values ('X', 'x@skylark-test.invalid', 'X')$$),
      ('read auth.users', 'select 1 from auth.users'),
      ('read the send counts', 'select 1 from public.form_sends')
    ) attacks (tries_to, command)
),
results as materialized (
  select who, tries_to, expected, pg_temp.attempt(who, command) as got from checks
)
select
  case when count(*) filter (where got is distinct from expected) = 0 then 'ALL PASS' else 'SOME FAILED' end as result,
  'TOTAL' as who,
  count(*) filter (where got = expected) || ' of ' || count(*) || ' passed' as tries_to,
  '' as expected,
  '' as got
from results
union all
-- Failures first, right under the total.
(select case when got = expected then 'pass' else 'FAIL' end, who, tries_to, expected, got
 from results order by got = expected, who, tries_to);

rollback;
