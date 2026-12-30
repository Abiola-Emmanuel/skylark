import LogOutButton from "@/components/account/LogOutButton";
import PageHeader from "@/components/PageHeader";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Portal" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function Portal() {
  await requirePerson("/portal");

  return (
    <>
      <PageHeader {...metadata} />
      <LogOutButton />
    </>
  );
}
