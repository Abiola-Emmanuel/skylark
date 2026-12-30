import Announcements from "@/components/admin/Announcements";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Announcements" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function AnnouncementsPage() {
  await requirePerson("/admin");

  return <Announcements title={metadata.title} />;
}
