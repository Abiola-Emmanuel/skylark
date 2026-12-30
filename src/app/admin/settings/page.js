import Settings from "@/components/admin/Settings";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "School settings" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function SettingsPage() {
  await requirePerson("/admin");

  return <Settings title={metadata.title} />;
}
