import "server-only";
import { Refusal } from "@/lib/auth/privateRoute";

// What the teacher teaches, in the order of the classes. The rules show each teacher only their own.
export async function readTeaching({ supabase }) {
  const { data, error } = await supabase
    .from("teaching")
    .select("class_id, subject_id, class:classes(name), subject:subjects(name)")
    .order("class_id")
    .order("subject(name)");
  if (error) throw error;
  return { jobs: data };
}

// The database would refuse too, but this says why.
export async function mustTeach(supabase, class_id, subject_id) {
  const { data, error } = await supabase
    .from("teaching")
    .select("id")
    .eq("class_id", class_id)
    .eq("subject_id", subject_id);
  if (error) throw error;
  if (!data.length) throw new Refusal(403, "You do not teach this subject in this class.");
}
