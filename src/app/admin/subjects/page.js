import Subjects from "@/components/admin/Subjects";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Subjects" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function SubjectsPage() {
  await requirePerson("/admin");

  return <Subjects title={metadata.title} />;
}
