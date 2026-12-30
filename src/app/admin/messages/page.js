import Messages from "@/components/admin/Messages";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Messages" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function MessagesPage() {
  await requirePerson("/admin");

  return <Messages title={metadata.title} />;
}
