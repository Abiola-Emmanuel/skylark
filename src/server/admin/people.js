import "server-only";
import { getRole } from "@/lib/auth/person";
import { Refusal } from "@/lib/auth/privateRoute";
import { emailPerson } from "@/lib/email";
import { checkPeopleList, checkPerson } from "@/lib/forms/admin";
import { logCode } from "@/lib/forms/readForm";
import { supabaseAdmin } from "@/lib/supabase";
import { approvedEmail } from "./approvedEmail";
import { checked, readPage } from "./rows";

export async function listPeople({ me, supabase, input }) {
  const { tab, search, page } = checked(checkPeopleList(input));
  const everyone = supabase
    .rpc("people", { search }, { count: "exact" })
    .eq("email_confirmed", true)
    .order("created_at", { ascending: false })
    .order("id");

  const [list, classes] = await Promise.all([
    readPage(tab === "waiting" ? everyone.is("role", null) : everyone.eq("role", tab), page),
    supabase.from("classes").select("id, name").order("id"),
  ]);
  if (classes.error) throw classes.error;
  return { ...list, classes: classes.data, me: me.id };
}

async function findPerson(supabase, id) {
  const gone = new Refusal(404, "This person is no longer here. Someone may have deleted the account.");
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) throw gone;

  const { data, error } = await supabase
    .rpc("people")
    .eq("id", id)
    .eq("email_confirmed", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw gone;
  return data;
}

// Approves, edits, or removes access.
export async function changePerson({ me, supabase, id, input, request }) {
  const { was, ...values } = checked(checkPerson(input));
  const person = await findPerson(supabase, id);

  if (person.id === me.id && values.role !== "admin")
    throw new Refusal(403, "You cannot change your own role. Ask another admin.");

  // Only if the role is still the one the admin saw. So two admins cannot undo each other's
  // work without knowing, and only one approval email is sent.
  const update = supabase.from("profiles").update(values).eq("id", person.id);
  const { data, error } = await (was ? update.eq("role", was) : update.is("role", null)).select("id");

  if (error?.code === "23503")
    throw new Refusal(422, "Choose a class.", { class_id: "Choose a class." });
  // Our own error from keep_one_admin().
  if (error?.code === "P0001")
    throw new Refusal(409, "The school must keep at least one admin.");
  if (error) throw error;
  if (!data.length)
    throw new Refusal(409, "Someone else has just changed this person. Close this and look again.");

  if (was || !values.role) return {};
  try {
    await emailPerson(person.email, approvedEmail(new URL("/login", request.url).href));
    return { emailed: true };
  } catch (error) {
    logCode("approve: saved, but the email failed.", error);
    return { emailed: false };
  }
}

export async function deletePerson({ me, supabase, id }) {
  // The secret key passes every database rule, so look at both people again just before using it.
  // shortcut: an approval in the same split second is lost with the account. Fine for a few admins.
  const [myRole, person] = await Promise.all([getRole(supabase, me.id), findPerson(supabase, id)]);
  if (myRole !== "admin") throw new Refusal(403, "You do not have access to this.");
  if (person.role)
    throw new Refusal(409, "Only a waiting account can be deleted. This person has been approved.");

  // The database would refuse too, but Supabase does not pass on why.
  const onlyCount = { count: "exact", head: true };
  const used = await Promise.all([
    supabase.from("grades").select("id", onlyCount).eq("student_id", person.id),
    supabase.from("teaching").select("id", onlyCount).eq("teacher_id", person.id),
  ]);
  for (const { error } of used) if (error) throw error;
  const [grades, teaching] = used;
  if (grades.count)
    throw new Refusal(409, "This person has grades, so the account cannot be deleted. They have no access.");
  if (teaching.count)
    throw new Refusal(409, "This person is still in Teaching. Choose another teacher there first.");

  const { error } = await supabaseAdmin().auth.admin.deleteUser(person.id);
  if (error) throw error;
}
