import "server-only";
import { lagosNow } from "@/lib/dates";
import { firstName } from "@/lib/portal";
import { readSettings } from "@/server/admin/settings";
import { selectAnnouncements } from "./announcements";
import { selectNotes } from "./notes";
import { readTeaching } from "./teaching";
import { readLessons, schoolDayNow } from "./timetable";

async function rowsOf(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

async function studentHome({ supabase }) {
  const [announcements, notes] = await Promise.all([
    rowsOf(selectAnnouncements(supabase).limit(3)),
    rowsOf(selectNotes(supabase).limit(3)),
  ]);
  return { announcements, notes };
}

async function teacherHome(context) {
  const [{ jobs }, counts, term] = await Promise.all([
    readTeaching(context),
    rowsOf(context.supabase.rpc("grade_counts")),
    readSettings(context),
  ]);
  return {
    term,
    jobs: jobs.map((job) => ({
      ...job,
      ...counts.find((row) => row.class_id === job.class_id && row.subject_id === job.subject_id),
    })),
  };
}

export async function readHome(context) {
  const { me, supabase } = context;
  const today = schoolDayNow();
  const [lessons, rest] = await Promise.all([
    today ? readLessons(supabase, today) : [],
    me.role === "teacher" ? teacherHome(context) : studentHome(context),
  ]);
  return { lessons, ...rest };
}

// For the page itself, so the big greeting is there from the start.
export async function readGreeting({ id, supabase }) {
  const { day, hour } = lagosNow();
  const person = await rowsOf(
    supabase.from("profiles").select("full_name, class:classes(name)").eq("id", id).single(),
  );
  const name = firstName(person.full_name);
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return { greeting: name ? `${hello}, ${name}` : hello, about: [day, person.class?.name].filter(Boolean).join(", ") };
}
