import "server-only";
import { checkSubject, checkSubjectList } from "@/lib/forms/admin";
import { changeOne, checked, readPage, rowId } from "./rows";

const sameName = { subjects_name_key: "There is already a subject with this name." };

export async function listSubjects({ supabase, input }) {
  const { page } = checked(checkSubjectList(input));
  return readPage(
    supabase.from("subjects").select("id, name", { count: "exact" }).order("name"),
    page,
  );
}

export const addSubject = async ({ supabase, input }) =>
  changeOne(supabase.from("subjects").insert(checked(checkSubject(input))), sameName);

export const changeSubject = async ({ supabase, id, input }) =>
  changeOne(
    supabase.from("subjects").update(checked(checkSubject(input))).eq("id", rowId(id)),
    sameName,
  );

export const deleteSubject = async ({ supabase, id }) =>
  changeOne(supabase.from("subjects").delete().eq("id", rowId(id)), {
    teaching_subject_id_fkey: "This subject is still in Teaching. Take it out of every class there first.",
    grades_subject_id_fkey: "This subject has grades, so it cannot be deleted.",
    notes_subject_id_fkey: "This subject still has notes, so it cannot be deleted.",
  });
