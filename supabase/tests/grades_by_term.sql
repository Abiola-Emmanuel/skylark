-- Tries to break the rules in the migration 20261231150000_grades_by_term.sql, as each kind of user.
-- Run the whole file in the Supabase SQL editor, after that migration. The first row is the total.
-- Everything is undone at the end: no user, class, grade, setting or change is kept.
begin;

-- Runs one command as one person, undoes it, and says what happened:
-- "N rows" when the database allowed it, or the error code when it refused.
-- 42501 = no permission, 23514 = breaks a table rule, 23505 = already there, P0001 = our own message.
create function pg_temp.attempt(who text, command text)
returns text
language plpgsql
as $$
declare
  owner_role text := current_user;
  person uuid := case who
    when 'waiting' then '00000000-0000-4000-a000-000000000001'
    when 'student' then '00000000-0000-4000-a000-000000000002'
    when 'teacher' then '00000000-0000-4000-a000-000000000003'
    when 'admin' then '00000000-0000-4000-a000-000000000004'
    when 'teacher of another class' then '00000000-0000-4000-a000-000000000005'
    when 'student in another class' then '00000000-0000-4000-a000-000000000006'
    when 'student who moved' then '00000000-0000-4000-a000-000000000007'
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

-- Fake users
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
select ('00000000-0000-4000-a000-00000000000' || n)::uuid, 'fake' || n || '@skylark-test.invalid', now(),
  jsonb_build_object('full_name', 'Fake ' || n)
from generate_series(1, 7) n;

-- Two fake classes and two fake subjects, so real ones never get in the way.
insert into public.classes (id, name) values (901, 'Fake class A'), (902, 'Fake class B');
insert into public.subjects (id, name) overriding system value values
  (900001, 'Fake Maths'), (900002, 'Fake Art');

update public.profiles set role = 'student', class_id = 901
  where id in ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000007');
update public.profiles set role = 'student', class_id = 902 where id = '00000000-0000-4000-a000-000000000006';
update public.profiles set role = 'teacher'
  where id in ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000005');
update public.profiles set role = 'admin' where id = '00000000-0000-4000-a000-000000000004';

insert into public.teaching (class_id, subject_id, teacher_id) values
  (901, 900001, '00000000-0000-4000-a000-000000000003'),
  (902, 900001, '00000000-0000-4000-a000-000000000005'),
  (902, 900002, '00000000-0000-4000-a000-000000000005');

-- It is term 2 now.
update public.school_settings set school_year = '2026/2027', term = 2;

-- 1 is a draft of this term. 2 to 5 are other terms. 6 was earned in class B this term, before the student moved to A.
insert into public.grades (id, student_id, subject_id, class_id, school_year, term, test, exam, published)
overriding system value values
  (900001, '00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 2, 30, 50, false),
  (900002, '00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 1, 20, 40, true),
  (900003, '00000000-0000-4000-a000-000000000002', 900001, 901, '2025/2026', 2, 20, 40, false),
  (900004, '00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 3, 20, 40, false),
  (900005, '00000000-0000-4000-a000-000000000007', 900001, 901, '2026/2027', 1, 20, null, false),
  (900006, '00000000-0000-4000-a000-000000000007', 900001, 902, '2026/2027', 2, 10, 20, true);

with people (person) as (
  values ('visitor'), ('secret key'), ('waiting'), ('student'), ('teacher'), ('admin'),
    ('teacher of another class'), ('student in another class'), ('student who moved')
),
checks (who, tries_to, command, expected) as (
  values
  -- The term rule, straight on the table
    ('teacher', 'change every grade, and reach only this term',
      $$update public.grades set test = 1 where id >= 900001$$, '1 rows'),
    ('teacher', 'publish a grade of an older term', $$update public.grades set published = true where id = 900003$$, '0 rows'),
    ('teacher', 'unpublish a grade of an older term', $$update public.grades set published = false where id = 900002$$, '0 rows'),
    ('teacher', 'delete every draft, and reach only this term', $$delete from public.grades where id >= 900001$$, '1 rows'),
    ('teacher', 'add a grade to an older term',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000002', 900001, 901, '2025/2026', 1, 1, 1)$$, '42501'),
    ('teacher', 'add a grade to a later term',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000007', 900001, 901, '2026/2027', 3, 1, 1)$$, '42501'),
    ('teacher', 'still read the older grades', $$select 1 from public.grades where id between 900001 and 900006$$, '5 rows'),
    ('database owner', 'find a function without an empty search_path',
      $$select 1 from unnest(array['public.save_grades(smallint, bigint, text, smallint, jsonb)', 'public.grade_counts()', 'public.my_subjects_now()', 'public.my_term_now()']) f where not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig))$$, '0 rows'),
    ('database owner', 'find save_grades or grade_counts skipping the rules',
      $$select 1 from pg_proc where proname in ('save_grades', 'grade_counts') and prosecdef$$, '0 rows'),

  -- What teachers count: 1 missing (the student who moved), 1 draft, 0 published. In class B: 1 missing, 1 published.
    ('teacher', 'count their grades',
      $$select 1 from public.grade_counts() where (class_id, subject_id, missing, draft, published) = (901, 900001, 1, 1, 0)$$, '1 rows'),
    ('teacher of another class', 'count their grades',
      $$select 1 from public.grade_counts() where (class_id, subject_id, missing, draft, published) in ((902, 900001, 1, 0, 1), (902, 900002, 1, 0, 0))$$, '2 rows'),

  -- What students learn about now
    ('student', 'read the subjects of their class', $$select 1 from public.my_subjects_now() where id = 900001$$, '1 rows'),
    ('student in another class', 'read the subjects of their class', $$select 1 from public.my_subjects_now() where id in (900001, 900002)$$, '2 rows'),
    ('student', 'read the term', $$select 1 from public.my_term_now() where school_year = '2026/2027' and term = 2$$, '1 rows')

  -- Saving many at once. Each list is [student, test, exam, published, was test, was exam, was published].
  union all
  select who, 'save grades: ' || tries_to,
    format('do $do$ begin perform public.save_grades(%s::smallint, 900001, %L, %s::smallint, %L); if (select count(*) from public.grades where %s) <> 1 then raise exception using errcode = ''WRONG''; end if; end $do$',
      class, year, term,
      (select jsonb_agg(jsonb_build_object('student_id', '00000000-0000-4000-a000-00000000000' || (r ->> 0), 'test', r -> 1, 'exam', r -> 2, 'published', r -> 3, 'was_test', r -> 4, 'was_exam', r -> 5, 'was_published', r -> 6)) from jsonb_array_elements(rows::jsonb) r),
      after),
    expected
  from (values
    ('teacher', 'change a draft', 901, '2026/2027', 2, '[[2, 31, 51, false, 30, 50, false]]', 'id = 900001 and total = 82', '0 rows'),
    ('teacher', 'publish', 901, '2026/2027', 2, '[[2, 30, 50, true, 30, 50, false]]', 'id = 900001 and published', '0 rows'),
    ('teacher', 'send the same again after the answer got lost', 901, '2026/2027', 2, '[[2, 30, 50, false, null, null, false]]', 'id = 900001 and total = 80', '0 rows'),
    ('teacher', 'empty a draft, which deletes it', 901, '2026/2027', 2, '[[2, null, null, false, 30, 50, false]]', '(select count(*) from public.grades where id = 900001) = 0 and id = 900002', '0 rows'),
    ('teacher', 'the test score was changed in another tab', 901, '2026/2027', 2, '[[2, 31, 51, false, 29, 50, false]]', 'true', 'P0001'),
    ('teacher', 'it was published in another tab', 901, '2026/2027', 2, '[[2, 31, 51, false, 30, 50, true]]', 'true', 'P0001'),
    ('teacher', 'it was new, but another tab added it', 901, '2026/2027', 2, '[[2, 31, 51, false, null, null, false]]', 'true', 'P0001'),
    ('teacher', 'publish without an exam score', 901, '2026/2027', 2, '[[2, 30, null, true, 30, 50, false]]', 'true', '23514'),
    ('teacher', 'test score 41', 901, '2026/2027', 2, '[[2, 41, 50, false, 30, 50, false]]', 'true', '23514'),
    ('teacher', 'a student whose grade is in another class', 901, '2026/2027', 2, '[[7, 1, 1, false, null, null, false]]', 'true', 'P0001'),
    ('teacher', 'a student of another class', 901, '2026/2027', 2, '[[6, 1, 1, false, null, null, false]]', 'true', '42501'),
    ('teacher', 'an older term', 901, '2026/2027', 1, '[[2, 21, 41, true, 20, 40, true]]', 'true', '42501'),
    ('teacher', 'another class', 902, '2026/2027', 2, '[[6, 1, 1, false, null, null, false]]', 'true', '42501'),
    ('teacher of another class', 'the first class', 901, '2026/2027', 2, '[[7, 1, 1, false, null, null, false]]', 'true', '42501'),
    ('teacher of another class', 'a new grade', 902, '2026/2027', 2, '[[6, 40, 60, false, null, null, false]]', 'class_id = 902 and total = 100', '0 rows'),
    ('teacher of another class', 'publish for a student who moved away', 902, '2026/2027', 2, '[[7, 11, 20, true, 10, 20, true]]', 'id = 900006 and total = 31', '0 rows'),
    ('student', 'their own grade', 901, '2026/2027', 2, '[[2, 40, 60, true, null, null, false]]', 'true', '42501'),
    ('admin', 'a grade', 901, '2026/2027', 2, '[[2, 40, 60, false, 30, 50, false]]', 'true', '42501'),
    ('visitor', 'a grade', 901, '2026/2027', 2, '[[2, 40, 60, false, 30, 50, false]]', 'true', '42501'),
    ('secret key', 'a grade', 901, '2026/2027', 2, '[[2, 40, 60, false, 30, 50, false]]', 'true', '42501')
  ) saves (who, tries_to, class, year, term, rows, after, expected)

  -- One bad row stops the good ones too
  union all
  values ('teacher', 'save a good row with a bad one, and keep neither',
    $$do $do$ begin begin perform public.save_grades(901::smallint, 900001, '2026/2027', 2::smallint, '[{"student_id": "00000000-0000-4000-a000-000000000002", "test": 1, "exam": 1, "published": false, "was_test": 30, "was_exam": 50, "was_published": false}, {"student_id": "00000000-0000-4000-a000-000000000006", "test": 1, "exam": 1, "published": false, "was_published": false}]'); exception when others then null; end; if (select total from public.grades where id = 900001) <> 80 then raise exception 'half saved'; end if; end $do$; $$, '0 rows')

  -- Everyone else gets nothing from the functions
  union all
  select person, 'call ' || name, 'select 1 from public.' || name || '()',
    case when person in ('visitor', 'secret key') then '42501' else '0 rows' end
  from people, unnest(array['grade_counts', 'my_subjects_now', 'my_term_now']) name
  where not (name = 'grade_counts' and person like 'teacher%') and not (name <> 'grade_counts' and person like 'student%')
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
