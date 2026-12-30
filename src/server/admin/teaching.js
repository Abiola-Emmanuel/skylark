import "server-only";
import { checkTeacher, checkTeaching, checkTeachingList } from "@/lib/forms/admin";
import { changeOne, checked, readPage, rowId } from "./rows";
import { whereBusy } from "./timetable";

// The database refuses anyone who is not a teacher now.
const notTeacher = { 42501: "This person is not a teacher now. Choose someone else." };

export async function listTeaching({ supabase, input }) {
  const { class_id, page } = checked(checkTeachingList(input));
  return readPage(
    supabase
      .from("teaching")
      .select("id, teacher_id, subject:subjects(name), teacher:profiles(full_name, role)", {
        count: "exact",
      })
      .eq("class_id", class_id)
      .order("subject(name)"),
    page,
  );
}

export const addTeaching = async ({ supabase, input }) =>
  changeOne(supabase.from("teaching").insert(checked(checkTeaching(input))), {
    ...notTeacher,
    one_teacher_per_subject: "This class already has this subject. Change its teacher instead.",
    23503: "This class or subject is no longer here. Reload the page.",
  });

// The database also gives the new teacher this subject's lessons in the timetable.
export async function changeTeaching({ supabase, id, input }) {
  const { teacher_id } = checked(checkTeacher(input));
  const job = supabase.from("teaching");

  return changeOne(job.update({ teacher_id }).eq("id", rowId(id)), {
    ...notTeacher,
    async teacher_in_one_place() {
      const { data, error } = await job.select("timetable(day, period)").eq("id", id).single();
      if (error) throw error;
      return whereBusy(supabase, teacher_id, data.timetable);
    },
  });
}

export const deleteTeaching = async ({ supabase, id }) =>
  changeOne(supabase.from("teaching").delete().eq("id", rowId(id)), {
    lesson_is_taught: "This subject is still in the timetable of this class. Take it out there first.",
  });
