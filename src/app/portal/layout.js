import Menu from "@/components/admin/Menu";
import { requirePerson } from "@/lib/auth/person";

// Nothing is sent until we know who is asking.
export const instant = false;

const links = [
  { href: "/portal", label: "Home" },
  { href: "/portal/grades", label: "Grades" },
  { href: "/portal/subjects", label: "Subjects", only: "student" },
  { href: "/portal/timetable", label: "Timetable" },
  { href: "/portal/notes", label: "Notes" },
  { href: "/portal/announcements", label: "Announcements" },
];

// Next.js does not run this again when moving between portal pages, so each page checks too.
export default async function PortalLayout({ children }) {
  const { role } = await requirePerson("/portal");

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Menu name="Portal" links={links.filter(({ only }) => !only || only === role)} />
      <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-5 py-6 outline-none lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
