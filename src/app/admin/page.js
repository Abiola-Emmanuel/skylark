import LogOutButton from "@/components/account/LogOutButton";
import PageHeader from "@/components/PageHeader";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Admin" };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function Admin() {
  await requirePerson("/admin");

  return (
    <>
      <PageHeader {...metadata} />
      <LogOutButton />
    </>
  );
}
