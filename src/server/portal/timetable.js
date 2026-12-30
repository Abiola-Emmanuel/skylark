import "server-only";
import { lagosNow } from "@/lib/dates";
import { days } from "@/lib/forms/admin";

// 1 is Monday. 0 at the weekend.
export const schoolDayNow = () => days.indexOf(lagosNow().day) + 1;

// A student's class, or a teacher's own lessons. The database rules choose which.
// day is optional, 1 is Monday.
export async function readLessons(supabase, day) {
  const lessons = supabase.from("timetable").select("day, period, class_id, subject_id").order("day").order("period");
  // Apart, because students cannot read teaching, which joins these tables.
  const [found, subjects, classes] = await Promise.all([
    day ? lessons.eq("day", day) : lessons,
    supabase.from("subjects").select("id, name"),
    supabase.from("classes").select("id, name"),
  ]);
  for (const { error } of [found, subjects, classes]) if (error) throw error;

  const nameIn = ({ data }, id) => data.find((row) => row.id === id)?.name;
  return found.data.map(({ class_id, subject_id, ...time }) => ({
    ...time,
    subject: nameIn(subjects, subject_id),
    class: nameIn(classes, class_id),
  }));
}

export const readWeek = async ({ supabase }) => ({ today: schoolDayNow(), lessons: await readLessons(supabase) });
