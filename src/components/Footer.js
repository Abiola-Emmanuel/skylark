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

const headingStyle = "font-heading text-xl leading-8 font-medium text-white";

export default function Footer() {
  return (
    <footer className="bg-brand-dark leading-8 text-brand-pale">
      <div className="page-width pt-16 pb-8.5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:gap-12.5">
          <div className="col-span-full lg:col-span-1">
            <p className="font-heading text-[1.6875rem] font-medium text-white">
              Skylark College
            </p>
            <p>Quality education from JSS1 to SS3.</p>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className={headingStyle}>{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="hover:text-white hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className={headingStyle}>Contact</h2>
            <SchoolDetails linkClassName="hover:text-white hover:underline" />
          </div>
        </div>
        <p className="mt-10 border-t border-brand-line pt-4.5">
          Skylark College. A practice project, not a real school.
        </p>
      </div>
    </footer>
  );
}
