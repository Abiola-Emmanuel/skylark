import StudentHome from "@/components/portal/StudentHome";
import TeacherHome from "@/components/portal/TeacherHome";
import { requirePerson } from "@/lib/auth/person";
import { readGreeting } from "@/server/portal/home";

export const metadata = { title: "Home" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function PortalPage() {
  const person = await requirePerson("/portal");

  const greeting = await readGreeting(person);
  return person.role === "teacher" ? <TeacherHome {...greeting} /> : <StudentHome {...greeting} />;
}
