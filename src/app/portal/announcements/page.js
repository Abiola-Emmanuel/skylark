import Announcements from "@/components/portal/Announcements";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Announcements" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function AnnouncementsPage() {
  const { role } = await requirePerson("/portal");

  return <Announcements title={metadata.title} isTeacher={role === "teacher"} />;
}
