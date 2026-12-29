import Link from "next/link";
import ButtonLink from "./ButtonLink";
import Crest from "./Crest";
import MobileMenu from "./MobileMenu";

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
    <header className="bg-white">
      <div className="page-width flex h-20 items-center justify-between lg:h-25">
        <Link href="/" className="flex items-center gap-3.5">
          <Crest />
          <span className="font-heading text-[1.6875rem] leading-none font-medium whitespace-nowrap">
            Skylark College
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-6 font-medium xl:gap-8">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="py-2 hover:text-brand">
                  {label}
                </Link>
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
