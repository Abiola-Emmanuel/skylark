import "server-only";
import { Refusal } from "@/lib/auth/privateRoute";
import { checkClassGrades, checkGradeChanges } from "@/lib/forms/portal";
import { checked } from "@/server/admin/rows";
import { readSettings } from "@/server/admin/settings";
import { mustTeach } from "./teaching";

// Every student of a class with their grade in one subject and term. Only the term now can be changed.
export async function readClassGrades({ supabase, input }) {
  const { class_id, subject_id, ...asked } = checked(checkClassGrades(input));
  const [now] = await Promise.all([readSettings({ supabase }), mustTeach(supabase, class_id, subject_id)]);
  const { school_year, term } = asked.term ? asked : now;
  const editable = school_year === now.school_year && term === now.term;

  const [students, grades] = await Promise.all([
    supabase.from("profiles").select("id, full_name").eq("role", "student").eq("class_id", class_id),
    supabase
      .from("grades")
      .select("student_id, test, exam, published")
      .match({ class_id, subject_id, school_year, term }),
  ]);
  for (const { error } of [students, grades]) if (error) throw error;

  const inClass = new Map(students.data.map(({ id, full_name }) => [id, full_name || "No name"]));
  const graded = new Map(grades.data.map((grade) => [grade.student_id, grade]));
  // An older term lists only who had a grade then: the class was not the same.
  const people = new Set(editable ? [...inClass.keys(), ...graded.keys()] : graded.keys());

  const rows = [...people].map((student_id) => ({
    student_id,
    // Teachers cannot read the names of students who left the class.
    name: inClass.get(student_id) ?? "A student who left this class",
    test: null,
    exam: null,
    published: false,
    ...graded.get(student_id),
  }));
  rows.sort((a, b) => inClass.has(b.student_id) - inClass.has(a.student_id) || a.name.localeCompare(b.name));
  return { now, school_year, term, editable, rows };
}

// Saves scores, publishes or unpublishes: all of them, or nothing. Gives back the table as it is now.
export async function saveClassGrades({ supabase, input }) {
  const { class_id, subject_id, school_year, term, changes } = checked(checkGradeChanges(input));
  await mustTeach(supabase, class_id, subject_id);

  const { error } = await supabase.rpc("save_grades", {
    for_class: class_id,
    for_subject: subject_id,
    for_year: school_year,
    for_term: term,
    changes,
  });
  // The first two are our own errors from save_grades().
  if (error?.message === "changed_elsewhere")
    throw new Refusal(
      409,
      "Nothing was saved, because some of these grades were just changed somewhere else, maybe in another tab.",
    );
  if (error?.message === "grade_in_other_class") {
    const why = "This student already has a grade for this subject this term, from another class.";
    throw new Refusal(409, `Nothing was saved. ${why} Empty the marked row, then save again.`, { [error.details]: why });
  }
  if (error?.code === "42501")
    throw new Refusal(
      409,
      "Nothing was saved. The school may have moved to another term, or a student has left this class. Reload the page to see how it is now.",
    );
  if (error) throw error;

  return readClassGrades({ supabase, input: { class_id, subject_id, school_year, term } });
}
