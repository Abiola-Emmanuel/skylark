import Link from "next/link";
import ButtonLink from "./ButtonLink";
import Crest from "./Crest";
import MobileMenu from "./MobileMenu";
import NavLink from "./NavLink";

const links = [
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-rule bg-white">
      <div className="page-width flex h-16 items-center justify-between lg:h-20">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5">
          <Crest />
          <span className="font-heading text-xl leading-none font-semibold whitespace-nowrap sm:text-2xl">
            Skylark College
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-6 font-medium xl:gap-8">
            {links.map(({ href, label }) => (
              <li key={href}>
                <NavLink href={href} className="py-2">
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <ButtonLink
            href="/book-a-visit"
            variant="header"
            className="hidden sm:block"
          >
            Book a visit
          </ButtonLink>
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
