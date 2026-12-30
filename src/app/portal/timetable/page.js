import Week from "@/components/portal/Week";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Timetable" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function TimetablePage() {
  const { role } = await requirePerson("/portal");

  return <Week title={metadata.title} role={role} />;
}
