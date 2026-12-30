import "server-only";

// Every published grade of the student, and the term now. The page chooses which term to show.
export async function readMyGrades({ me, supabase }) {
  const [grades, now] = await Promise.all([
    // The rules check this too.
    supabase
      .from("grades")
      .select("id, school_year, term, test, exam, total, subject:subjects(name)")
      .eq("student_id", me.id)
      .eq("published", true)
      .order("subject(name)"),
    supabase.rpc("my_term_now").single(),
  ]);
  for (const { error } of [grades, now]) if (error) throw error;
  return { now: now.data, grades: grades.data };
}
