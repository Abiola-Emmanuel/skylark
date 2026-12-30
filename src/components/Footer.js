import Link from "next/link";
import SchoolDetails from "./SchoolDetails";

const columns = [
  {
    title: "School",
    links: [
      { href: "/about", label: "About us" },
      { href: "/academics", label: "Academics" },
      { href: "/gallery", label: "Gallery" },
      { href: "/news", label: "News" },
      { href: "/login", label: "Log in" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { href: "/admissions", label: "How to join" },
      { href: "/book-a-visit", label: "Book a visit" },
      { href: "/admissions#questions", label: "Questions" },
    ],
  },
];

const headingStyle = "mb-3 font-semibold text-white";

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-brand-pale">
      <div className="page-width pt-16 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:gap-12.5">
          <div className="col-span-full lg:col-span-1">
            <p className="font-logo text-2xl font-semibold text-white">
              Skylark College
            </p>
            <p className="mt-3">A co-educational day school, JSS1 to SS3</p>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className={headingStyle}>{title}</h2>
              <ul className="grid gap-2">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="text-link hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-full md:col-span-1">
            <h2 className={headingStyle}>Contact</h2>
            <SchoolDetails className="grid gap-2" linkClassName="text-link hover:text-white" />
          </div>
        </div>
        <p className="mt-12 border-t border-brand-line pt-6 text-sm">
          Skylark College. A practice project, not a real school.
        </p>
      </div>
    </footer>
  );
}
