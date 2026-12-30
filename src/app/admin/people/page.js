import People from "@/components/admin/People";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "People" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function PeoplePage() {
  await requirePerson("/admin");

  return <People title={metadata.title} />;
}
