import "server-only";

// What the forms on the admin pages offer. Emails tell two teachers with the same name apart.
export async function readChoices({ supabase }) {
  const [classes, subjects, teachers] = await Promise.all([
    supabase.from("classes").select("id, name").order("id"),
    supabase.from("subjects").select("id, name").order("name"),
    supabase.rpc("people").select("id, full_name, email").eq("role", "teacher").order("full_name"),
  ]);
  for (const { error } of [classes, subjects, teachers]) if (error) throw error;
  return { classes: classes.data, subjects: subjects.data, teachers: teachers.data };
}
