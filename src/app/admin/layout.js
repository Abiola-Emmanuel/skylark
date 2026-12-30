import Menu from "@/components/admin/Menu";
import { requirePerson } from "@/lib/auth/person";

// Nothing is sent until we know who is asking.
export const instant = false;

// Next.js does not run this again when moving between admin pages, so each page checks too.
export default async function AdminLayout({ children }) {
  await requirePerson("/admin");

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Menu />
      <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-5 py-8 outline-none lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
