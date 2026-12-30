import Teaching from "@/components/admin/Teaching";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Teaching" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function TeachingPage() {
  await requirePerson("/admin");

  return <Teaching title={metadata.title} />;
}
