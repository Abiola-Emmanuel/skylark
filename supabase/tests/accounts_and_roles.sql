-- Tries to break every rule in the accounts migration, as each kind of user.
-- Run the whole file in the Supabase SQL editor, after the migration. The first row is the total.
-- Everything is undone at the end: no user, profile or change is kept.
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

-- Fake users. The first one also sends a fake role and class, as a cheat would.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-a000-000000000001', 'waiting@skylark-test.invalid',
    '{"full_name": "  Fake Waiting  ", "role": "admin", "class_id": 6, "class": "SS3"}'),
  ('00000000-0000-4000-a000-000000000002', 'student@skylark-test.invalid', '{"full_name": "Fake Student"}'),
  ('00000000-0000-4000-a000-000000000003', 'teacher@skylark-test.invalid', '{"full_name": "Fake Teacher"}'),
  ('00000000-0000-4000-a000-000000000004', 'admin@skylark-test.invalid', '{"full_name": "Fake Admin"}'),
  ('00000000-0000-4000-a000-000000000005', 'admin2@skylark-test.invalid', '{"full_name": "Fake Second Admin"}'),
  ('00000000-0000-4000-a000-000000000006', 'noname@skylark-test.invalid', null),
  ('00000000-0000-4000-a000-000000000007', 'longname@skylark-test.invalid',
    jsonb_build_object('full_name', repeat('a', 5000)));

update public.profiles set role = 'student', class_id = 1 where id = '00000000-0000-4000-a000-000000000002';
update public.profiles set role = 'teacher' where id = '00000000-0000-4000-a000-000000000003';
update public.profiles set role = 'admin'
  where id in ('00000000-0000-4000-a000-000000000004', '00000000-0000-4000-a000-000000000005');

with checks (who, tries_to, command, expected) as (
  -- Sign-up and tables
  values
    ('database owner', 'find the new profile: tidy name, no role, no class',
      $$select 1 from public.profiles where id = '00000000-0000-4000-a000-000000000001'
        and full_name = 'Fake Waiting' and role is null and class_id is null$$, '1 rows'),
    ('database owner', 'find a profile for a sign-up with no name',
      $$select 1 from public.profiles where id = '00000000-0000-4000-a000-000000000006' and full_name = ''$$, '1 rows'),
    ('database owner', 'find a very long name cut to 100 letters',
      $$select 1 from public.profiles where id = '00000000-0000-4000-a000-000000000007' and char_length(full_name) = 100$$, '1 rows'),
    ('database owner', 'find a user without a profile',
      $$select 1 from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id)$$, '0 rows'),
    ('database owner', 'find the six classes in order',
      $$select 1 from (select string_agg(name, ',' order by id) as names from public.classes) c
        where names = 'JSS1,JSS2,JSS3,SS1,SS2,SS3'$$, '1 rows'),
    ('database owner', 'delete a user but leave the profile behind',
      $$do $do$ begin
        delete from auth.users where id = '00000000-0000-4000-a000-000000000002';
        if exists (select 1 from public.profiles where id = '00000000-0000-4000-a000-000000000002') then
          raise exception 'profile left behind';
        end if;
      end $do$; $$, '0 rows'),
    ('database owner', 'remove every admin at once',
      $$update public.profiles set role = null where role = 'admin'$$, 'P0001'),
    ('database owner', 'find a table with row level security off',
      $$select 1 from pg_class where oid in ('public.classes'::regclass, 'public.profiles'::regclass)
        and not relrowsecurity$$, '0 rows'),
    ('database owner', 'find a function that skips the rules without an empty search_path',
      $$select 1 from pg_proc where oid in ('public.is_admin()'::regprocedure,
        'public.keep_one_admin()'::regprocedure, 'public.create_profile()'::regprocedure)
        and prosecdef and not coalesce('search_path=""' = any (proconfig), false)$$, '0 rows'),
    ('database owner', 'find a function callable by someone who does not need it',
      $$select 1 from (values ('anon'), ('authenticated'), ('service_role')) r (name),
        (values ('public.is_admin()'), ('public.keep_one_admin()'), ('public.create_profile()')) f (name)
        where has_function_privilege(r.name, f.name, 'execute')
        and not (r.name = 'authenticated' and f.name = 'public.is_admin()')$$, '0 rows'),

  -- Admin
    ('admin', 'read all profiles', 'select 1 from public.profiles',
      (select count(*) from public.profiles) || ' rows'),
    ('admin', 'read classes', 'select 1 from public.classes', '6 rows'),
    ('admin', 'approve a student with a class',
      $$update public.profiles set role = 'student', class_id = 2 where id = '00000000-0000-4000-a000-000000000001'$$, '1 rows'),
    ('admin', 'approve a teacher',
      $$update public.profiles set role = 'teacher' where id = '00000000-0000-4000-a000-000000000001'$$, '1 rows'),
    ('admin', 'move a student to another class',
      $$update public.profiles set class_id = 3 where id = '00000000-0000-4000-a000-000000000002'$$, '1 rows'),
    ('admin', 'take away a student''s access',
      $$update public.profiles set role = null, class_id = null where id = '00000000-0000-4000-a000-000000000002'$$, '1 rows'),
    ('admin', 'remove another admin while one remains',
      $$update public.profiles set role = 'teacher' where id = '00000000-0000-4000-a000-000000000005'$$, '1 rows'),
    ('admin', 'become a teacher',
      $$update public.profiles set role = 'teacher' where id = '00000000-0000-4000-a000-000000000004'$$, '42501'),
    ('admin', 'empty their own role',
      $$update public.profiles set role = null where id = '00000000-0000-4000-a000-000000000004'$$, '42501'),
    ('admin', 'save a student without a class',
      $$update public.profiles set role = 'student' where id = '00000000-0000-4000-a000-000000000001'$$, '23514'),
    ('admin', 'save a teacher with a class',
      $$update public.profiles set class_id = 1 where id = '00000000-0000-4000-a000-000000000003'$$, '23514'),
    ('admin', 'save an admin with a class',
      $$update public.profiles set class_id = 1 where id = '00000000-0000-4000-a000-000000000005'$$, '23514'),
    ('admin', 'save a waiting person with a class',
      $$update public.profiles set class_id = 1 where id = '00000000-0000-4000-a000-000000000001'$$, '23514'),
    ('admin', 'save a role that does not exist',
      $$update public.profiles set role = 'owner' where id = '00000000-0000-4000-a000-000000000001'$$, '23514'),

  -- Visitors who are not logged in, and the server's secret key
    ('visitor', 'call is_admin()', 'select public.is_admin()', '42501'),
    ('visitor', 'read profiles', 'select 1 from public.profiles', '42501'),
    ('visitor', 'read classes', 'select 1 from public.classes', '42501'),
    ('visitor', 'change roles', $$update public.profiles set role = 'admin', class_id = null$$, '42501'),
    ('secret key', 'read profiles', 'select 1 from public.profiles', '42501'),
    ('secret key', 'change roles', $$update public.profiles set role = 'admin', class_id = null$$, '42501'),

  -- Who reads classes
    ('waiting', 'read classes', 'select 1 from public.classes', '0 rows'),
    ('student', 'read classes', 'select 1 from public.classes', '6 rows'),
    ('teacher', 'read classes', 'select 1 from public.classes', '6 rows')

  -- The same attacks by everyone who is logged in but not an admin
  union all
  select person, tries_to, command, expected
  from (values ('waiting'), ('student'), ('teacher')) people (person),
    (values
      ('read their own profile', 'select 1 from public.profiles where id = auth.uid()', '1 rows'),
      ('read anyone else''s profile', 'select 1 from public.profiles where id <> auth.uid()', '0 rows'),
      ('make themselves admin',
        $$update public.profiles set role = 'admin', class_id = null where id = auth.uid()$$, '0 rows'),
      ('put themselves in SS3',
        $$update public.profiles set role = 'student', class_id = 6 where id = auth.uid()$$, '0 rows'),
      ('change everyone''s role', $$update public.profiles set role = 'teacher', class_id = null$$, '0 rows')
    ) attacks (tries_to, command, expected)

  -- Things nobody may do through the site, not even an admin
  union all
  select person, tries_to, command, '42501'
  from (values ('visitor'), ('waiting'), ('student'), ('teacher'), ('admin')) people (person),
    (values
      ('change a name', $$update public.profiles set full_name = 'Changed'$$),
      ('add a profile', 'insert into public.profiles (id) values (gen_random_uuid())'),
      ('delete a profile', 'delete from public.profiles'),
      ('empty the profiles table', 'truncate public.profiles'),
      ('add a class', $$insert into public.classes (id, name) values (7, 'SS4')$$),
      ('rename a class', $$update public.classes set name = 'X' where id = 1$$),
      ('delete a class', 'delete from public.classes')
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
