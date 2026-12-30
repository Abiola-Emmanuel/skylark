import Notes from "@/components/portal/Notes";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Notes" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function NotesPage() {
  const { role } = await requirePerson("/portal");

  return <Notes title={metadata.title} isTeacher={role === "teacher"} />;
}
