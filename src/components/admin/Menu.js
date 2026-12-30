"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/people", label: "People" },
  { href: "/admin/subjects", label: "Subjects" },
  { href: "/admin/teaching", label: "Teaching" },
  { href: "/admin/timetable", label: "Timetable" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/visits", label: "Visits" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/settings", label: "School settings" },
];

// A side menu on a computer, three short rows on a phone.
export default function Menu() {
  const page = usePathname();

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 bg-brand px-5 pt-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:flex-nowrap lg:items-stretch lg:overflow-y-auto lg:px-4 lg:py-8">
      <Link href="/" className="font-logo text-xl font-semibold lg:px-3">
        Skylark College
      </Link>

      <nav aria-label="Admin" className="order-last -mx-3 mt-3 w-[calc(100%+1.5rem)] lg:order-none lg:mx-0 lg:mt-10 lg:mb-auto lg:w-auto">
        <ul className="flex flex-wrap lg:flex-col lg:gap-1">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={page === href ? "page" : undefined}
                className="block border-b-4 border-transparent px-3 py-2.5 -outline-offset-2 hover:bg-brand-dark aria-[current=page]:border-white aria-[current=page]:font-bold lg:border-b-0 lg:border-l-4 lg:aria-[current=page]:bg-brand-dark"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <form action="/api/auth/logout" method="post">
        <button className="button cursor-pointer border border-white px-4 py-2 hover:bg-brand-dark lg:w-full">
          Log out
        </button>
      </form>
    </header>
  );
}
