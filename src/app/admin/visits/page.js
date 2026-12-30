import Visits from "@/components/admin/Visits";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Visit requests" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function VisitsPage() {
  await requirePerson("/admin");

  return <Visits title={metadata.title} />;
}
