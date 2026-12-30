import Overview from "@/components/admin/Overview";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Overview" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function OverviewPage() {
  await requirePerson("/admin");

  return <Overview title={metadata.title} />;
}
