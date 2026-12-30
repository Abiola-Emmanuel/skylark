import ClassGrades from "@/components/portal/ClassGrades";
import MyGrades from "@/components/portal/MyGrades";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Grades" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function GradesPage() {
  const { role } = await requirePerson("/portal");

  return role === "teacher" ? <ClassGrades title={metadata.title} /> : <MyGrades title={metadata.title} />;
}
