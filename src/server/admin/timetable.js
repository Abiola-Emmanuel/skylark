import "server-only";
import { Refusal } from "@/lib/auth/privateRoute";
import { checkLesson, checkLessonSubject, checkTimetable, days } from "@/lib/forms/admin";
import { changeOne, checked, rowId } from "./rows";

// Says which lesson the teacher already has at one of these times. times: [{ day, period }].
export async function whereBusy(supabase, teacher_id, times) {
  const { data, error } = await supabase
    .from("timetable")
    .select("day, period, teaching(class:classes(name), teacher:profiles(full_name))")
    .eq("teacher_id", teacher_id)
    .order("day")
    .order("period");
  if (error) throw error;

  const busy = data.find((lesson) =>
    times.some(({ day, period }) => day === lesson.day && period === lesson.period),
  );
  // Someone took that lesson out in the meantime.
  if (!busy) return "The timetable has just changed. Please try again.";
  const { teacher, class: other } = busy.teaching;
  return `${teacher.full_name || "This teacher"} already teaches ${other.name} on ${days[busy.day - 1]}, period ${busy.period}.`;
}

export async function readTimetable({ supabase, input }) {
  const { class_id } = checked(checkTimetable(input));
  const [lessons, subjects] = await Promise.all([
    supabase.from("timetable").select("id, day, period, subject_id").eq("class_id", class_id),
    supabase
      .from("teaching")
      .select("subject_id, subject:subjects(name), teacher:profiles(full_name)")
      .eq("class_id", class_id)
      .order("subject(name)"),
  ]);
  if (lessons.error) throw lessons.error;
  if (subjects.error) throw subjects.error;
  return { lessons: lessons.data, subjects: subjects.data };
}

async function teacherOf(supabase, class_id, subject_id) {
  const { data, error } = await supabase
    .from("teaching")
    .select("teacher_id")
    .eq("class_id", class_id)
    .eq("subject_id", subject_id)
    .maybeSingle();
  if (error) throw error;
  if (!data)
    throw new Refusal(409, "This class does not have this subject now. Add it in Teaching first.");
  return data.teacher_id;
}

const clashes = (supabase, teacher_id, time) => ({
  class_in_one_place: "Someone else has just filled this period. Close this and look again.",
  teacher_in_one_place: () => whereBusy(supabase, teacher_id, [time]),
  lesson_is_taught: "The teacher of this subject has just changed. Please try again.",
});

export async function addLesson({ supabase, input }) {
  const lesson = checked(checkLesson(input));
  const teacher_id = await teacherOf(supabase, lesson.class_id, lesson.subject_id);
  return changeOne(
    supabase.from("timetable").insert({ ...lesson, teacher_id }),
    clashes(supabase, teacher_id, lesson),
  );
}

export async function changeLesson({ supabase, id, input }) {
  const { subject_id } = checked(checkLessonSubject(input));
  const { data: lesson, error } = await supabase
    .from("timetable")
    .select("class_id, day, period")
    .eq("id", rowId(id))
    .maybeSingle();
  if (error) throw error;
  if (!lesson) throw new Refusal(404, "This lesson is no longer here. Close this and look again.");

  const teacher_id = await teacherOf(supabase, lesson.class_id, subject_id);
  return changeOne(
    supabase.from("timetable").update({ subject_id, teacher_id }).eq("id", id),
    clashes(supabase, teacher_id, lesson),
  );
}

export const deleteLesson = async ({ supabase, id }) =>
  changeOne(supabase.from("timetable").delete().eq("id", rowId(id)));
