import Timetable from "@/components/admin/Timetable";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Timetable" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function TimetablePage() {
  await requirePerson("/admin");

  return <Timetable title={metadata.title} />;
}
