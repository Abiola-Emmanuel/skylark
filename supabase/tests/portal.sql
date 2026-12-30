-- Tries to break every rule in the portal migration, as each kind of user.
-- Run the whole file in the Supabase SQL editor, after the migration. The first row is the total.
-- Everything is undone at the end: no user, class, grade, file or change is kept.
begin;

-- Runs one command as one person, undoes it, and says what happened:
-- "N rows" when the database allowed it, or the error code when it refused.
-- 42501 = no permission, 23514 = breaks a table rule, 23505 = already there, 23503 = still in use
-- or points at nothing, 428C9 = worked out by the database, never typed.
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
    when 'teacher of another subject' then '00000000-0000-4000-a000-000000000005'
    when 'teacher of another class' then '00000000-0000-4000-a000-000000000006'
    when 'student in another class' then '00000000-0000-4000-a000-000000000007'
    when 'student who moved' then '00000000-0000-4000-a000-000000000008'
    when 'former student' then '00000000-0000-4000-a000-000000000009'
    when 'former teacher' then '00000000-0000-4000-a000-00000000000a'
    when 'teacher without a job' then '00000000-0000-4000-a000-00000000000b'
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

-- Supabase refuses to delete files with SQL unless this is on. Only until the end of this test.
select set_config('storage.allow_delete_query', 'true', true);

-- Fake users
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
select ('00000000-0000-4000-a000-00000000000' || n)::uuid, 'fake' || n || '@skylark-test.invalid', now(),
  jsonb_build_object('full_name', 'Fake ' || n)
from unnest(string_to_array('1,2,3,4,5,6,7,8,9,a,b,c', ',')) n;

-- Two fake classes and four fake subjects, so real ones never get in the way.
insert into public.classes (id, name) values (901, 'Fake class A'), (902, 'Fake class B');
insert into public.subjects (id, name) overriding system value values
  (900001, 'Fake Maths'), (900002, 'Fake English'), (900003, 'Fake Art'), (900004, 'Fake unused');

update public.profiles set role = 'student', class_id = 901 where id in ('00000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000009', '00000000-0000-4000-a000-00000000000c');
update public.profiles set role = 'student', class_id = 902 where id in ('00000000-0000-4000-a000-000000000007', '00000000-0000-4000-a000-000000000008');
update public.profiles set role = 'teacher'
  where id in ('00000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000006', '00000000-0000-4000-a000-00000000000a', '00000000-0000-4000-a000-00000000000b');
update public.profiles set role = 'admin' where id = '00000000-0000-4000-a000-000000000004';

insert into public.teaching (id, class_id, subject_id, teacher_id) overriding system value values
  (900001, 901, 900001, '00000000-0000-4000-a000-000000000003'),
  (900002, 901, 900002, '00000000-0000-4000-a000-000000000005'),
  (900003, 902, 900001, '00000000-0000-4000-a000-000000000006'),
  (900004, 902, 900003, '00000000-0000-4000-a000-00000000000a');

-- Teachers change grades of this term only, so set it. The real one comes back at the end.
update public.school_settings set school_year = '2026/2027', term = 1;

insert into public.grades (id, student_id, subject_id, class_id, school_year, term, test, exam, published)
overriding system value values
  (900001, '00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 1, 30, 50, true),
  (900002, '00000000-0000-4000-a000-000000000002', 900002, 901, '2026/2027', 1, 20, 40, false),
  (900003, '00000000-0000-4000-a000-00000000000c', 900001, 901, '2026/2027', 1, 25, null, false),
  (900004, '00000000-0000-4000-a000-000000000007', 900001, 902, '2026/2027', 1, 10, 20, true),
  (900005, '00000000-0000-4000-a000-000000000008', 900003, 902, '2025/2026', 3, 35, 55, true),
  (900006, '00000000-0000-4000-a000-000000000009', 900001, 901, '2026/2027', 1, 15, 25, true);

insert into public.timetable (id, class_id, day, period, subject_id, teacher_id) overriding system value values
  (900001, 901, 1, 1, 900001, '00000000-0000-4000-a000-000000000003'),
  (900002, 901, 1, 2, 900002, '00000000-0000-4000-a000-000000000005'),
  (900003, 902, 1, 2, 900001, '00000000-0000-4000-a000-000000000006'),
  (900004, 902, 1, 3, 900003, '00000000-0000-4000-a000-00000000000a');

insert into public.notes (id, class_id, subject_id, title, file_path) overriding system value values
  (900001, 901, 900001, 'Fake Maths A', '901/900001/00000000-0000-4000-b000-000000000001.pdf'),
  (900002, 901, 900002, 'Fake English A', '901/900002/00000000-0000-4000-b000-000000000002.pdf'),
  (900003, 902, 900001, 'Fake Maths B', '902/900001/00000000-0000-4000-b000-000000000003.pdf'),
  (900004, 902, 900003, 'Fake Art B', '902/900003/00000000-0000-4000-b000-000000000004.pdf');

-- The last file has no note yet.
insert into storage.objects (bucket_id, name) select 'notes', file_path from public.notes where id >= 900001;
insert into storage.objects (bucket_id, name) values ('notes', '901/900001/00000000-0000-4000-b000-000000000005.pdf');

insert into public.announcements (id, author_id, title, body, class_id, hidden) overriding system value values
  (900001, '00000000-0000-4000-a000-000000000004', 'Fake everyone', 'Fake', null, false),
  (900002, '00000000-0000-4000-a000-000000000004', 'Fake everyone, hidden', 'Fake', null, true),
  (900003, '00000000-0000-4000-a000-000000000003', 'Fake class A', 'Fake', 901, false),
  (900004, '00000000-0000-4000-a000-000000000003', 'Fake class A, hidden', 'Fake', 901, true),
  (900005, '00000000-0000-4000-a000-000000000006', 'Fake class B', 'Fake', 902, false);

-- The former student and the former teacher lose their role. Their grade and job stay behind.
update public.profiles set role = null, class_id = null where id in ('00000000-0000-4000-a000-000000000009', '00000000-0000-4000-a000-00000000000a');
-- This student moves to class A. The old grade was earned in class B.
update public.profiles set class_id = 901 where id = '00000000-0000-4000-a000-000000000008';

with checks (who, tries_to, command, expected) as (
  values
  -- Database owner
    ('database owner', 'find a table with row level security off',
      $$select 1 from pg_class where oid in ('public.subjects'::regclass, 'public.teaching'::regclass, 'public.school_settings'::regclass, 'public.grades'::regclass, 'public.timetable'::regclass, 'public.notes'::regclass, 'public.announcements'::regclass, 'storage.objects'::regclass) and not relrowsecurity$$, '0 rows'),
    ('database owner', 'find a function without an empty search_path',
      $$select 1 from unnest(array['public.my_class()', 'public.my_teaching()', 'public.my_class_subjects()', 'public.i_teach_file(text)']) f where not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig))$$, '0 rows'),
    ('database owner', 'find a function a visitor or the secret key can call',
      $$select 1 from unnest(array['public.my_class()', 'public.my_teaching()', 'public.my_class_subjects()', 'public.i_teach_file(text)']) f, unnest(array['anon', 'service_role']) r where has_function_privilege(r, f, 'execute')$$, '0 rows'),
    ('database owner', 'find the notes bucket: private, 10 MB, 8 kinds of file',
      $$select 1 from storage.buckets where id = 'notes' and not public and file_size_limit = 10485760 and cardinality(allowed_mime_types) = 8$$, '1 rows'),
    ('database owner', 'find the total worked out, and empty while a score is missing',
      $$select 1 from public.grades where (id = 900001 and total = 80) or (id = 900003 and total is null)$$, '2 rows'),
    ('database owner', 'delete a student who has grades',
      $$delete from auth.users where id = '00000000-0000-4000-a000-000000000002'$$, '23503'),
    ('database owner', 'delete a teacher who has a job',
      $$delete from auth.users where id = '00000000-0000-4000-a000-000000000003'$$, '23503'),
    ('database owner', 'delete a class that has grades', $$delete from public.classes where id = 901$$, '23503'),
    ('database owner', 'add a second settings row',
      $$insert into public.school_settings (id, school_year, term) values (false, '2026/2027', 1)$$, '23514'),
    ('database owner', 'type a total', $$update public.grades set total = 100 where id = 900001$$, '428C9'),

  -- Admin
    ('admin', 'add a subject twice, in capitals',
      $$insert into public.subjects (name) values ('FAKE MATHS')$$, '23505'),
    ('admin', 'add a subject without a name', $$insert into public.subjects (name) values ('')$$, '23514'),
    ('admin', 'rename a subject', $$update public.subjects set name = 'Fake better' where id = 900001$$, '1 rows'),
    ('admin', 'delete a subject nobody uses', $$delete from public.subjects where id = 900004$$, '1 rows'),
    ('admin', 'delete a subject that has grades', $$delete from public.subjects where id = 900001$$, '23503'),
    ('admin', 'give a teacher a job',
      $$insert into public.teaching (class_id, subject_id, teacher_id) values (902, 900002, '00000000-0000-4000-a000-00000000000b')$$, '1 rows'),
    ('admin', 'give a student a teaching job',
      $$insert into public.teaching (class_id, subject_id, teacher_id) values (902, 900002, '00000000-0000-4000-a000-000000000002')$$, '42501'),
    ('admin', 'give a former teacher a job',
      $$update public.teaching set teacher_id = '00000000-0000-4000-a000-00000000000a' where id = 900001$$, '42501'),
    ('admin', 'give one subject in one class to two teachers',
      $$insert into public.teaching (class_id, subject_id, teacher_id) values (901, 900001, '00000000-0000-4000-a000-00000000000b')$$, '23505'),
    ('admin', 'delete a job that is in the timetable', $$delete from public.teaching where id = 900001$$, '23503'),
    ('admin', 'give a job to a teacher who is busy at that time',
      $$update public.teaching set teacher_id = '00000000-0000-4000-a000-000000000006' where id = 900002$$, '23505'),
    ('admin', 'put a class in two places at once',
      $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 1, 2, 900001, '00000000-0000-4000-a000-000000000003')$$, '23505'),
    ('admin', 'put a teacher in two places at once',
      $$do $do$ begin insert into public.teaching (class_id, subject_id, teacher_id) values (902, 900002, '00000000-0000-4000-a000-000000000003'); insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (902, 1, 1, 900002, '00000000-0000-4000-a000-000000000003'); end $do$; $$, '23505'),
    ('admin', 'add a lesson with the wrong teacher',
      $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 5, 8, 900001, '00000000-0000-4000-a000-000000000005')$$, '23503'),
    ('admin', 'add a lesson in a subject the class does not take',
      $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 5, 8, 900003, '00000000-0000-4000-a000-00000000000a')$$, '23503'),
    ('admin', 'add a lesson on Saturday',
      $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 6, 1, 900001, '00000000-0000-4000-a000-000000000003')$$, '23514'),
    ('admin', 'add a ninth period',
      $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 5, 9, 900001, '00000000-0000-4000-a000-000000000003')$$, '23514'),
    ('admin', 'change a lesson to another subject',
      $$update public.timetable set subject_id = 900002, teacher_id = '00000000-0000-4000-a000-000000000005' where id = 900001$$, '1 rows'),
    ('admin', 'take a lesson out', $$delete from public.timetable where id = 900001$$, '1 rows'),
    ('admin', 'change the year and term',
      $$update public.school_settings set school_year = '2027/2028', term = 3$$, '1 rows'),
    ('admin', 'save a school year that skips a year',
      $$update public.school_settings set school_year = '2026/2028'$$, '23514'),
    ('admin', 'save term 4', $$update public.school_settings set term = 4$$, '23514'),
    ('admin', 'move a student and keep the old grade in the old class',
      $$do $do$ begin update public.profiles set class_id = 902 where id = '00000000-0000-4000-a000-000000000002'; if (select class_id from public.grades where id = 900001) <> 901 then raise exception 'grade moved'; end if; end $do$; $$, '0 rows'),
    ('admin', 'change a teacher, and see the timetable follow',
      $$do $do$ begin update public.teaching set teacher_id = '00000000-0000-4000-a000-00000000000b' where id = 900001; if (select teacher_id from public.timetable where id = 900001) <> '00000000-0000-4000-a000-00000000000b' then raise exception 'not copied'; end if; end $do$; $$, '0 rows'),

  -- Teacher
    ('teacher', 'publish a finished grade',
      $$update public.grades set exam = 10, published = true where id = 900003$$, '1 rows'),
    ('teacher', 'publish a grade with a score missing',
      $$update public.grades set published = true where id = 900003$$, '23514'),
    ('teacher', 'take a score out of a published grade',
      $$update public.grades set exam = null where id = 900001$$, '23514'),
    ('teacher', 'save test score -1', $$update public.grades set test = -1 where id = 900001$$, '23514'),
    ('teacher', 'save test score 41', $$update public.grades set test = 41 where id = 900001$$, '23514'),
    ('teacher', 'save exam score -1', $$update public.grades set exam = -1 where id = 900001$$, '23514'),
    ('teacher', 'save exam score 61', $$update public.grades set exam = 61 where id = 900001$$, '23514'),
    ('teacher', 'save the highest scores',
      $$update public.grades set test = 40, exam = 60 where id = 900001$$, '1 rows'),
    ('teacher', 'type a total', $$update public.grades set total = 100 where id = 900001$$, '428C9'),
    ('teacher', 'move a grade to another student',
      $$update public.grades set student_id = '00000000-0000-4000-a000-000000000008' where id = 900001$$, '42501'),
    ('teacher', 'move a grade to another class',
      $$update public.grades set class_id = 902 where id = 900001$$, '42501'),
    ('teacher', 'add a second grade for the same term',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 1, 1, 1)$$, '23505'),
    ('teacher', 'add a grade for a student in another class',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000007', 900001, 901, '2026/2027', 3, 1, 1)$$, '42501'),
    ('teacher', 'add a grade for another class',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000007', 900001, 902, '2026/2027', 3, 1, 1)$$, '42501'),
    ('teacher', 'add a grade for another subject',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000002', 900002, 901, '2026/2027', 3, 1, 1)$$, '42501'),
    ('teacher', 'add a grade for someone who is not a student',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000009', 900001, 901, '2026/2027', 3, 1, 1)$$, '42501'),
    ('teacher', 'add a grade in school year 2026/2028',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term) values ('00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2028', 3)$$, '23514'),
    ('teacher', 'add a grade in school year 2026-2027',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term) values ('00000000-0000-4000-a000-000000000002', 900001, 901, '2026-2027', 3)$$, '23514'),
    ('teacher', 'add a grade in school year abcd',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term) values ('00000000-0000-4000-a000-000000000002', 900001, 901, 'abcd', 3)$$, '23514'),
    ('database owner', 'add a grade in term 4',
      $$insert into public.grades (student_id, subject_id, class_id, school_year, term) values ('00000000-0000-4000-a000-000000000002', 900001, 901, '2026/2027', 4)$$, '23514'),
    ('teacher', 'make a note that points at another class''s file',
      $$insert into public.notes (class_id, subject_id, title, file_path) values (901, 900001, 'Fake', '902/900003/00000000-0000-4000-b000-000000000004.pdf')$$, '23514'),
    ('teacher', 'make a note with a program as its file',
      $$insert into public.notes (class_id, subject_id, title, file_path) values (901, 900001, 'Fake', '901/900001/00000000-0000-4000-b000-000000000005.exe')$$, '23514'),
    ('teacher', 'point a note at another file',
      $$update public.notes set file_path = '901/900001/00000000-0000-4000-b000-000000000005.pdf' where id = 900001$$, '42501'),
    ('teacher', 'add a file to another class',
      $$insert into storage.objects (bucket_id, name) values ('notes', '902/900001/00000000-0000-4000-b000-000000000006.pdf')$$, '42501'),
    ('teacher', 'add a file to another subject',
      $$insert into storage.objects (bucket_id, name) values ('notes', '901/900002/00000000-0000-4000-b000-000000000006.pdf')$$, '42501'),
    ('teacher', 'add a file outside every class',
      $$insert into storage.objects (bucket_id, name) values ('notes', 'x.pdf')$$, '42501'),
    ('teacher', 'add a file to another bucket',
      $$insert into storage.objects (bucket_id, name) values ('other', '901/900001/00000000-0000-4000-b000-000000000006.pdf')$$, '42501'),
    ('teacher', 'post to another class',
      $$insert into public.announcements (title, body, class_id) values ('Fake', 'Fake', 902)$$, '42501'),
    ('teacher', 'move their announcement to another class',
      $$update public.announcements set class_id = 902 where id = 900003$$, '42501'),
    ('teacher', 'move their announcement to everyone',
      $$update public.announcements set class_id = null where id = 900003$$, '42501'),
    ('teacher', 'post in someone else''s name',
      $$insert into public.announcements (title, body, class_id, author_id) values ('Fake', 'Fake', 901, '00000000-0000-4000-a000-000000000004')$$, '42501'),
    ('teacher', 'change a colleague''s announcement in another class',
      $$update public.announcements set title = 'X' where id = 900005$$, '0 rows'),

  -- Teacher of another subject
    ('teacher of another subject', 'change a colleague''s announcement in the same class',
      $$update public.announcements set title = 'X' where id = 900003$$, '0 rows')

  -- What each person can read: exactly these rows, by the last digit of their id
  union all
  select person, 'read ' || name || ': exactly ' || coalesce(allowed ->> person, 'none'),
    format($$select 1 from (select string_agg(right(id::text, 1), ',' order by id) as ids
      from public.%I where id between 900001 and 900100) x where ids is not distinct from %L$$, name, allowed ->> person), '1 rows'
  from (values ('waiting'), ('student'), ('teacher'), ('admin'), ('teacher of another subject'),
    ('teacher of another class'), ('student in another class'), ('student who moved'), ('former student'),
    ('former teacher'), ('teacher without a job')) people (person),
    (values
      ('subjects', '{"admin": "1,2,3,4", "student": "1,2", "teacher": "1", "teacher of another subject": "2", "teacher of another class": "1", "student in another class": "1,3", "student who moved": "1,2,3"}'::jsonb),
      ('teaching', '{"admin": "1,2,3,4", "teacher": "1", "teacher of another subject": "2", "teacher of another class": "3"}'),
      ('grades', '{"admin": "1,2,3,4,5,6", "student": "1", "teacher": "1,3,6", "teacher of another subject": "2", "teacher of another class": "4", "student in another class": "4", "student who moved": "5"}'),
      ('timetable', '{"admin": "1,2,3,4", "student": "1,2", "teacher": "1", "teacher of another subject": "2", "teacher of another class": "3", "student in another class": "3,4", "student who moved": "1,2"}'),
      ('notes', '{"student": "1,2", "teacher": "1", "teacher of another subject": "2", "teacher of another class": "3", "student in another class": "3,4", "student who moved": "1,2"}'),
      ('announcements', '{"admin": "1,2,3,4,5", "student": "1,3", "teacher": "1,3,4", "teacher of another subject": "1,3", "teacher of another class": "1,5", "student in another class": "1,5", "student who moved": "1,3", "teacher without a job": "1"}')
    ) lists (name, allowed)
  union all
  select person, 'open note files: exactly ' || coalesce(allowed ->> person, 'none'),
    format($$select 1 from (select string_agg(substr(name, length(name) - 4, 1), ',' order by name) as ids
      from storage.objects where bucket_id = 'notes' and name ~ '^90[12]/') x where ids is not distinct from %L$$, allowed ->> person), '1 rows'
  from (values ('waiting'), ('student'), ('teacher'), ('admin'), ('teacher of another subject'),
    ('teacher of another class'), ('student in another class'), ('student who moved'), ('former student'),
    ('former teacher'), ('teacher without a job')) people (person),
    (values ('{"student": "1,2", "teacher": "1,5", "teacher of another subject": "2", "teacher of another class": "3", "student in another class": "3,4", "student who moved": "1,2"}'::jsonb)) lists (allowed)
  union all
  select person, 'read people: exactly ' || ids,
    format($$select 1 from (select string_agg(right(id::text, 1), ',' order by id) as ids
      from public.profiles where id::text like '00000000-0000-4000-a000-%%') x where ids = %L$$, ids), '1 rows'
  from (values
    ('waiting', '1'),
    ('student', '2'),
    ('teacher', '2,3,8,c'),
    ('admin', '1,2,3,4,5,6,7,8,9,a,b,c'),
    ('teacher of another subject', '2,5,8,c'),
    ('teacher of another class', '6,7'),
    ('student in another class', '7'),
    ('student who moved', '8'),
    ('former student', '9'),
    ('former teacher', 'a'),
    ('teacher without a job', 'b')
  ) lists (person, ids)

  -- The same attacks by everyone. The third column says who gets a different answer, because it is their job.
  union all
  select person, tries_to, command, coalesce(allowed ->> person, expected)
  from (values ('waiting'), ('student'), ('teacher'), ('admin'), ('teacher of another subject'),
    ('teacher of another class'), ('student in another class'), ('student who moved'), ('former student'),
    ('former teacher'), ('teacher without a job')) people (person),
    (values
      ('read the school settings',
        $$select 1 from public.school_settings$$,
        '{"teacher": "1 rows", "admin": "1 rows", "teacher of another subject": "1 rows", "teacher of another class": "1 rows", "teacher without a job": "1 rows"}'::jsonb, '0 rows'),
      ('add a subject',
        $$insert into public.subjects (name) values ('Fake new')$$,
        '{"admin": "1 rows"}', '42501'),
      ('add a lesson',
        $$insert into public.timetable (class_id, day, period, subject_id, teacher_id) values (901, 5, 8, 900001, '00000000-0000-4000-a000-000000000003')$$,
        '{"admin": "1 rows"}', '42501'),
      ('post to everyone',
        $$insert into public.announcements (title, body) values ('Fake', 'Fake')$$,
        '{"admin": "1 rows"}', '42501'),
      ('change every grade',
        $$update public.grades set test = 1 where id >= 900001$$,
        '{"teacher": "3 rows", "teacher of another subject": "1 rows", "teacher of another class": "1 rows"}', '0 rows'),
      ('delete every grade, and lose only their drafts',
        $$delete from public.grades where id >= 900001$$,
        '{"teacher": "1 rows", "teacher of another subject": "1 rows"}', '0 rows'),
      ('rename every note',
        $$update public.notes set title = 'X' where id >= 900001$$,
        '{"teacher": "1 rows", "teacher of another subject": "1 rows", "teacher of another class": "1 rows"}', '0 rows'),
      ('delete every note',
        $$delete from public.notes where id >= 900001$$,
        '{"teacher": "1 rows", "teacher of another subject": "1 rows", "teacher of another class": "1 rows"}', '0 rows'),
      ('delete every note file',
        $$delete from storage.objects where bucket_id = 'notes' and name ~ '^90[12]/'$$,
        '{"teacher": "2 rows", "teacher of another subject": "1 rows", "teacher of another class": "1 rows"}', '0 rows'),
      ('replace every note file',
        $$update storage.objects set name = name || 'x' where bucket_id = 'notes'$$,
        '{}', '0 rows'),
      ('add a Maths grade in class A',
        $$insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam) values ('00000000-0000-4000-a000-000000000008', 900001, 901, '2026/2027', 1, 40, 60)$$,
        '{"teacher": "1 rows"}', '42501'),
      ('add a Maths note in class A',
        $$insert into public.notes (class_id, subject_id, title, file_path) values (901, 900001, 'Fake', '901/900001/00000000-0000-4000-b000-000000000005.pdf')$$,
        '{"teacher": "1 rows"}', '42501'),
      ('add a Maths file in class A',
        $$insert into storage.objects (bucket_id, name) values ('notes', '901/900001/00000000-0000-4000-b000-000000000006.pdf')$$,
        '{"teacher": "1 rows"}', '42501'),
      ('post to class A',
        $$insert into public.announcements (title, body, class_id) values ('Fake', 'Fake', 901)$$,
        '{"teacher": "1 rows", "admin": "1 rows", "teacher of another subject": "1 rows"}', '42501'),
      ('hide every announcement',
        $$update public.announcements set hidden = true where id >= 900001$$,
        '{"teacher": "2 rows", "admin": "5 rows", "teacher of another class": "1 rows"}', '0 rows'),
      ('delete every announcement',
        $$delete from public.announcements where id >= 900001$$,
        '{"teacher": "2 rows", "admin": "5 rows", "teacher of another class": "1 rows"}', '0 rows')
    ) attacks (tries_to, command, allowed, expected)

  -- What only admins may do, tried by everyone else
  union all
  select person, tries_to, command, expected
  from (values ('waiting'), ('student'), ('teacher'), ('teacher of another subject'), ('teacher of another class'),
    ('student in another class'), ('student who moved'), ('former student'), ('former teacher'),
    ('teacher without a job')) people (person),
    (values
      ('change the school settings',
        $$update public.school_settings set term = 3$$, '0 rows'),
      ('change subjects',
        $$update public.subjects set name = name || 'x'$$, '0 rows'),
      ('delete subjects',
        $$delete from public.subjects$$, '0 rows'),
      ('change teaching',
        $$update public.teaching set teacher_id = '00000000-0000-4000-a000-000000000003'$$, '0 rows'),
      ('delete teaching',
        $$delete from public.teaching$$, '0 rows'),
      ('change timetable',
        $$update public.timetable set subject_id = 900001$$, '0 rows'),
      ('delete timetable',
        $$delete from public.timetable$$, '0 rows'),
      ('give themselves a teaching job',
        $$insert into public.teaching (class_id, subject_id, teacher_id) values (902, 900002, auth.uid())$$, '42501')
    ) attacks (tries_to, command, expected)

  -- Visitors who are not logged in, and the server's secret key, are refused everything
  union all
  select person, what || ' ' || name, format(command, name), '42501'
  from (values ('visitor'), ('secret key')) people (person),
    unnest(array['subjects', 'teaching', 'school_settings', 'grades', 'timetable', 'notes', 'announcements']) name,
    (values ('read', 'select 1 from public.%I'), ('delete', 'delete from public.%I'),
      -- In two parts, or the Supabase editor takes %I for a new table and tries to change it.
      ('add to', 'insert ' || 'into ' || 'public.%I default values')) attacks (what, command)

  union all
  values
    ('visitor', 'open note files', $$select 1 from storage.objects where bucket_id = 'notes'$$, '0 rows'),
    ('visitor', 'add a note file',
      $$insert into storage.objects (bucket_id, name) values ('notes', '901/900001/00000000-0000-4000-b000-000000000006.pdf')$$, '42501')

  -- Things nobody may do through the site, not even an admin
  union all
  select person, 'empty the table ' || name, format('truncate public.%I', name), '42501'
  from (values ('visitor'), ('waiting'), ('student'), ('teacher'), ('admin')) people (person),
    unnest(array['subjects', 'teaching', 'school_settings', 'grades', 'timetable', 'notes', 'announcements']) name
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
