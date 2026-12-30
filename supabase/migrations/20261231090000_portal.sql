-- The portal: subjects, teaching, school settings, grades, timetable, notes with files, announcements.
-- Run once in the Supabase SQL editor, after 20261230180000_admin_area.sql.
-- If any part fails, nothing is saved.
begin;

create domain public.school_year as text check (
  case when value ~ '^20\d\d/20\d\d$'
    then right(value, 4)::int = left(value, 4)::int + 1
    else false
  end
);

-- Nothing here is deleted together with something else: the database refuses to delete
-- a subject, class or person that is still used in another table.
create table public.subjects (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100 and name = trim(name))
);
create unique index subjects_name_key on public.subjects (lower(name));

-- The same names as src/content/subjects.js.
insert into public.subjects (name) values
  ('English Language'), ('Mathematics'), ('Basic Science'), ('Digital Skills'), ('Social Studies'),
  ('Physics'), ('Chemistry'), ('Biology'), ('Further Mathematics'),
  ('Accounting'), ('Commerce'), ('Economics'), ('Marketing'),
  ('Literature'), ('Government'), ('History'), ('Visual Arts');

-- One teacher for each subject in each class.
create table public.teaching (
  id bigint generated always as identity primary key,
  class_id smallint not null references public.classes (id),
  subject_id bigint not null references public.subjects (id),
  teacher_id uuid not null references public.profiles (id),
  constraint one_teacher_per_subject unique (class_id, subject_id),
  -- Only so the timetable can point at all three together.
  unique (class_id, subject_id, teacher_id)
);
create index on public.teaching (teacher_id);

-- Always exactly one row.
create table public.school_settings (
  id boolean primary key default true check (id),
  school_year public.school_year not null,
  term smallint not null check (term between 1 and 3)
);
insert into public.school_settings (school_year, term) values ('2026/2027', 1);

-- class_id is the class where the grade was earned. It never changes, even when the student moves.
create table public.grades (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles (id),
  subject_id bigint not null references public.subjects (id),
  class_id smallint not null references public.classes (id),
  school_year public.school_year not null,
  term smallint not null check (term between 1 and 3),
  -- A draft may still miss a score.
  test smallint check (test between 0 and 40),
  exam smallint check (exam between 0 and 60),
  total smallint generated always as (test + exam) stored,
  published boolean not null default false,
  constraint one_grade_per_term unique (student_id, subject_id, school_year, term),
  constraint published_grades_are_complete
    check (not published or (test is not null and exam is not null))
);
create index on public.grades (class_id, subject_id, school_year, term);

create table public.timetable (
  id bigint generated always as identity primary key,
  class_id smallint not null,
  -- 1 is Monday.
  day smallint not null check (day between 1 and 5),
  period smallint not null check (period between 1 and 8),
  subject_id bigint not null,
  -- Always the teacher in teaching: the database copies a new teacher here by itself.
  teacher_id uuid not null,
  constraint lesson_is_taught foreign key (class_id, subject_id, teacher_id)
    references public.teaching (class_id, subject_id, teacher_id) on update cascade,
  constraint class_in_one_place unique (class_id, day, period),
  constraint teacher_in_one_place unique (teacher_id, day, period)
);

-- The file itself is in the private storage bucket "notes", at file_path.
create table public.notes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  class_id smallint not null references public.classes (id),
  subject_id bigint not null references public.subjects (id),
  title text not null check (char_length(title) between 1 and 100),
  -- class/subject/random name. Starting with the note's own class and subject matters: otherwise
  -- a teacher could open another class's file by making a note that points at it.
  file_path text not null unique check (
    starts_with(file_path, class_id || '/' || subject_id || '/')
    and file_path ~ '^\d+/\d+/[0-9a-f-]{36}\.(pdf|doc|docx|ppt|pptx|jpg|png|webp)$'
  )
);
create index on public.notes (class_id, subject_id);

create table public.announcements (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- Always the person who is logged in. Emptied if their account is deleted.
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 3000),
  -- Empty means everyone.
  class_id smallint references public.classes (id),
  hidden boolean not null default false
);

-- Lock every table for everyone, including the server's secret key, then open only what is needed.
alter table public.subjects enable row level security;
alter table public.teaching enable row level security;
alter table public.school_settings enable row level security;
alter table public.grades enable row level security;
alter table public.timetable enable row level security;
alter table public.notes enable row level security;
alter table public.announcements enable row level security;

revoke all on public.subjects, public.teaching, public.school_settings, public.grades,
  public.timetable, public.notes, public.announcements
  from public, anon, authenticated, service_role;

grant select on public.subjects, public.teaching, public.school_settings, public.grades,
  public.timetable, public.notes, public.announcements to authenticated;
grant delete on public.subjects, public.teaching, public.grades,
  public.timetable, public.notes, public.announcements to authenticated;

grant insert (name), update (name) on public.subjects to authenticated;
grant insert (class_id, subject_id, teacher_id), update (teacher_id) on public.teaching to authenticated;
grant update (school_year, term) on public.school_settings to authenticated;
grant insert (student_id, subject_id, class_id, school_year, term, test, exam, published),
  update (test, exam, published) on public.grades to authenticated;
grant insert (class_id, day, period, subject_id, teacher_id),
  update (subject_id, teacher_id) on public.timetable to authenticated;
grant insert (class_id, subject_id, title, file_path), update (title) on public.notes to authenticated;
grant insert (title, body, class_id, hidden),
  update (title, body, class_id, hidden) on public.announcements to authenticated;

-- The next three skip the rules, because the rules below cannot look inside the tables they protect.
-- Each one only tells the caller about the caller, and reads the role fresh every time,
-- so losing a role or a teaching job counts at once.

-- The caller's class. Empty for anyone who is not a student now.
create function public.my_class()
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
  select class_id from public.profiles where id = (select auth.uid()) and role = 'student';
$$;

-- What the caller teaches. No rows for anyone who is not a teacher now.
create function public.my_teaching()
returns table (class_id smallint, subject_id bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select t.class_id, t.subject_id
  from public.teaching t
  join public.profiles p on p.id = t.teacher_id
  where p.id = (select auth.uid()) and p.role = 'teacher';
$$;

-- The subjects a student may see: those of their class now, and those of their own published
-- grades and their class's notes, which would otherwise show without a subject name.
create function public.my_class_subjects()
returns setof bigint
language sql
stable
security definer
set search_path = ''
as $$
  select subject_id from public.teaching where class_id = (select public.my_class())
  union
  select subject_id from public.notes where class_id = (select public.my_class())
  union
  select subject_id from public.grades
  where student_id = (select auth.uid()) and published and (select public.my_class()) is not null;
$$;

revoke all on function public.my_class(), public.my_teaching(), public.my_class_subjects()
  from public, anon, authenticated, service_role;
grant execute on function public.my_class(), public.my_teaching(), public.my_class_subjects()
  to authenticated;

-- People: added to the rule that lets each person read their own profile.
create policy "Teachers read students in their classes" on public.profiles
  for select to authenticated
  using (role = 'student' and class_id in (select t.class_id from public.my_teaching() t));

-- Subjects
create policy "Read own subjects, admins read all" on public.subjects
  for select to authenticated
  using (
    (select public.is_admin())
    or id in (select public.my_class_subjects())
    or id in (select t.subject_id from public.my_teaching() t)
  );
create policy "Admins add subjects" on public.subjects
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins change subjects" on public.subjects
  for update to authenticated using ((select public.is_admin()));
create policy "Admins delete subjects" on public.subjects
  for delete to authenticated using ((select public.is_admin()));

-- Teaching. Only someone who is a teacher now can be given a job.
create policy "Teachers read their own jobs, admins read all" on public.teaching
  for select to authenticated
  using (
    (select public.is_admin())
    or (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
  );
create policy "Admins add teaching" on public.teaching
  for insert to authenticated
  with check (
    (select public.is_admin())
    and exists (select 1 from public.profiles p where p.id = teacher_id and p.role = 'teacher')
  );
create policy "Admins change the teacher" on public.teaching
  for update to authenticated
  using ((select public.is_admin()))
  with check (
    (select public.is_admin())
    and exists (select 1 from public.profiles p where p.id = teacher_id and p.role = 'teacher')
  );
create policy "Admins delete teaching" on public.teaching
  for delete to authenticated using ((select public.is_admin()));

-- School settings. Teachers need the year and term to enter grades.
create policy "Teachers and admins read settings" on public.school_settings
  for select to authenticated
  using (exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('teacher', 'admin')
  ));
create policy "Admins change settings" on public.school_settings
  for update to authenticated using ((select public.is_admin()));

-- Grades
create policy "Students read own published grades, teachers theirs, admins all" on public.grades
  for select to authenticated
  using (
    (select public.is_admin())
    or (published and student_id = (select auth.uid()) and (select public.my_class()) is not null)
    or (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
  );
create policy "Teachers add grades for students in the class now" on public.grades
  for insert to authenticated
  with check (
    (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
    and exists (
      select 1 from public.profiles p
      where p.id = student_id and p.role = 'student' and p.class_id = grades.class_id
    )
  );
create policy "Teachers change grades" on public.grades
  for update to authenticated
  using ((class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t));
create policy "Teachers delete drafts" on public.grades
  for delete to authenticated
  using (
    not published
    and (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
  );

-- Timetable
create policy "Read own lessons, admins read all" on public.timetable
  for select to authenticated
  using (
    (select public.is_admin())
    or class_id = (select public.my_class())
    or (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
  );
create policy "Admins add lessons" on public.timetable
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins change lessons" on public.timetable
  for update to authenticated using ((select public.is_admin()));
create policy "Admins delete lessons" on public.timetable
  for delete to authenticated using ((select public.is_admin()));

-- Notes
create policy "Students read notes of their class, teachers theirs" on public.notes
  for select to authenticated
  using (
    class_id = (select public.my_class())
    or (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
  );
create policy "Teachers add notes" on public.notes
  for insert to authenticated
  with check ((class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t));
create policy "Teachers change notes" on public.notes
  for update to authenticated
  using ((class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t));
create policy "Teachers delete notes" on public.notes
  for delete to authenticated
  using ((class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t));

-- Announcements. An empty class_id is never in the list of a teacher's classes,
-- so teachers cannot post to everyone.
create policy "Read announcements meant for you, admins read all" on public.announcements
  for select to authenticated
  using (
    (select public.is_admin())
    or (not hidden and (
      class_id = (select public.my_class())
      or class_id in (select t.class_id from public.my_teaching() t)
      or (class_id is null and exists (
        select 1 from public.profiles p where p.id = (select auth.uid()) and p.role is not null
      ))
    ))
    or (author_id = (select auth.uid()) and class_id in (select t.class_id from public.my_teaching() t))
  );
create policy "Admins post to anyone, teachers to their classes" on public.announcements
  for insert to authenticated
  with check (
    (select public.is_admin())
    or class_id in (select t.class_id from public.my_teaching() t)
  );
create policy "Admins change all announcements, teachers their own" on public.announcements
  for update to authenticated
  using (
    (select public.is_admin())
    or (author_id = (select auth.uid()) and class_id in (select t.class_id from public.my_teaching() t))
  );
create policy "Admins delete all announcements, teachers their own" on public.announcements
  for delete to authenticated
  using (
    (select public.is_admin())
    or (author_id = (select auth.uid()) and class_id in (select t.class_id from public.my_teaching() t))
  );

-- Files. Private, 10 MB at most.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('notes', 'notes', false, 10485760, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg', 'image/png', 'image/webp'
]);

-- The class and subject are the first two folders of the file's name.
create function public.i_teach_file(file_name text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.my_teaching() t
    where starts_with(file_name, t.class_id || '/' || t.subject_id || '/')
  );
$$;

revoke all on function public.i_teach_file(text) from public, anon, authenticated, service_role;
grant execute on function public.i_teach_file(text) to authenticated;

-- A file opens only for someone who can read its note. The rules on notes apply inside "exists".
-- Teachers also see their files before the note is made. There is no rule for changing or
-- replacing a file, so nobody can: a new file gets a new name.
create policy "Read files of notes you can read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'notes'
    and (
      exists (select 1 from public.notes n where n.file_path = objects.name)
      or public.i_teach_file(name)
    )
  );
create policy "Teachers add note files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'notes' and public.i_teach_file(name));
create policy "Teachers delete note files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'notes' and public.i_teach_file(name));

commit;
