import LogOutButton from "@/components/account/LogOutButton";
import PageHeader from "@/components/PageHeader";
import { requirePerson } from "@/lib/auth/person";

export const metadata = { title: "Waiting for approval", description: "Your email is confirmed. The school must approve your account before you can use it. Please come back later."  };

// Nothing is sent until we know who is asking.
export const instant = false;

export default async function Waiting() {
  await requirePerson("/waiting");

  return (
    <>
      <PageHeader {...metadata} />
      <LogOutButton />
    </>
  );
}
