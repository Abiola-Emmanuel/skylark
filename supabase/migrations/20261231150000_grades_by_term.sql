-- Teachers change grades only in the school year and term of the school settings.
-- Run once in the Supabase SQL editor, after 20261231090000_portal.sql.
-- If any part fails, nothing is saved.
begin;

-- The same rules as before, plus the term. To correct an older grade, an admin sets the term back for a short time.
alter policy "Teachers add grades for students in the class now" on public.grades
  with check (
    (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
    and (school_year, term) in (select s.school_year, s.term from public.school_settings s)
    and exists (
      select 1 from public.profiles p
      where p.id = student_id and p.role = 'student' and p.class_id = grades.class_id
    )
  );
alter policy "Teachers change grades" on public.grades
  using (
    (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
    and (school_year, term) in (select s.school_year, s.term from public.school_settings s)
  );
alter policy "Teachers delete drafts" on public.grades
  using (
    not published
    and (class_id, subject_id) in (select t.class_id, t.subject_id from public.my_teaching() t)
    and (school_year, term) in (select s.school_year, s.term from public.school_settings s)
  );

-- Saves many grades of one class and subject, or none of them. The rules above still apply.
-- changes: [{ student_id, test, exam, published, was_test, was_exam, was_published }], where "was" is
-- what the teacher saw. A grade that is different by now stops everything, so two open tabs
-- cannot overwrite each other. A draft without any score is deleted.
create function public.save_grades(
  for_class smallint, for_subject bigint, for_year text, for_term smallint, changes jsonb
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  change record;
begin
  -- One at a time for each class and subject, so the check below sees what the other tab just saved.
  perform pg_advisory_xact_lock(hashtext('public.save_grades'), hashtext(for_class || '/' || for_subject));

  for change in
    select c.*, g.id as grade_id, g.test as now_test, g.exam as now_exam,
      coalesce(g.published, false) as now_published
    from jsonb_to_recordset(changes) as c (
      student_id uuid, test smallint, exam smallint, published boolean,
      was_test smallint, was_exam smallint, was_published boolean
    )
    left join public.grades g
      on g.student_id = c.student_id and g.class_id = for_class and g.subject_id = for_subject
      and g.school_year = for_year and g.term = for_term
  loop
    -- Already as asked, for example when the first answer got lost on the way.
    continue when (change.now_test, change.now_exam, change.now_published)
      is not distinct from (change.test, change.exam, change.published);

    if (change.now_test, change.now_exam, change.now_published)
      is distinct from (change.was_test, change.was_exam, change.was_published) then
      raise exception 'changed_elsewhere';
    end if;

    if change.grade_id is null then
      begin
        insert into public.grades (student_id, subject_id, class_id, school_year, term, test, exam, published)
        values (change.student_id, for_subject, for_class, for_year, for_term, change.test, change.exam, change.published);
      exception when unique_violation then
        -- The student earned it in another class this term, so this teacher cannot see it.
        raise exception 'grade_in_other_class' using detail = change.student_id;
      end;
    elsif change.test is null and change.exam is null and not change.published then
      delete from public.grades where id = change.grade_id;
    else
      update public.grades
      set test = change.test, exam = change.exam, published = change.published
      where id = change.grade_id;
    end if;

    -- The rules skip a row without an error when the term is over.
    if not found then
      raise insufficient_privilege;
    end if;
  end loop;
end;
$$;

-- What the caller teaches, with how many grades are missing, draft and published this term.
create function public.grade_counts()
returns table (class_id smallint, subject_id bigint, missing bigint, draft bigint, published bigint)
language sql
stable
set search_path = ''
as $$
  select t.class_id, t.subject_id,
    (select count(*) from public.profiles p
      where p.role = 'student' and p.class_id = t.class_id and not exists (
        select 1 from public.grades g
        where g.student_id = p.id and g.class_id = t.class_id and g.subject_id = t.subject_id
          and g.school_year = s.school_year and g.term = s.term
      )),
    (select count(*) from public.grades g
      where g.class_id = t.class_id and g.subject_id = t.subject_id
        and g.school_year = s.school_year and g.term = s.term and not g.published),
    (select count(*) from public.grades g
      where g.class_id = t.class_id and g.subject_id = t.subject_id
        and g.school_year = s.school_year and g.term = s.term and g.published)
  from public.my_teaching() t
  cross join public.school_settings s;
$$;

-- The next two skip the rules, because students cannot read teaching or the school settings.
-- They give a student only the subjects of their own class, and only the year and term.
create function public.my_subjects_now()
returns table (id bigint, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.name
  from public.teaching t
  join public.subjects s on s.id = t.subject_id
  where t.class_id = (select public.my_class());
$$;

create function public.my_term_now()
returns table (school_year text, term smallint)
language sql
stable
security definer
set search_path = ''
as $$
  select s.school_year::text, s.term
  from public.school_settings s
  where (select public.my_class()) is not null;
$$;

revoke all on function public.save_grades(smallint, bigint, text, smallint, jsonb),
  public.grade_counts(), public.my_subjects_now(), public.my_term_now()
  from public, anon, authenticated, service_role;
grant execute on function public.save_grades(smallint, bigint, text, smallint, jsonb),
  public.grade_counts(), public.my_subjects_now(), public.my_term_now()
  to authenticated;

commit;
