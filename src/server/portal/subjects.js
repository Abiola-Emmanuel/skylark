import "server-only";
import { readLessons } from "./timetable";

// The subjects of the student's class now, with the days they have each one.
export async function readMySubjects({ supabase }) {
  const [subjects, lessons] = await Promise.all([
    supabase.rpc("my_subjects_now").order("name"),
    readLessons(supabase),
  ]);
  if (subjects.error) throw subjects.error;
  return {
    subjects: subjects.data.map((subject) => ({
      ...subject,
      days: lessons.filter((lesson) => lesson.subject === subject.name).map(({ day }) => day),
    })),
  };
}
