-- Makes one existing user the first admin. Run in the Supabase SQL editor, after that person has signed up.
-- Change the email below first, but do not save your real email in this file.
do $$
declare
  admin_email text := 'admin@example.com';
begin
  update public.profiles
  set role = 'admin', class_id = null
  where id = (
    select id from auth.users
    where lower(email) = lower(trim(admin_email))
      and email_confirmed_at is not null
  );

  if not found then
    raise exception 'No user with a confirmed email matches %. Nothing was changed.', admin_email;
  end if;
end;
$$;
