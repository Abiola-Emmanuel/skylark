import { redirect } from "next/navigation";
import MySubjects from "@/components/portal/MySubjects";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Subjects" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function SubjectsPage() {
  const { role } = await requirePerson("/portal");

  // Teachers see theirs on Home.
  if (role !== "student") redirect("/portal");
  return <MySubjects title={metadata.title} />;
}
