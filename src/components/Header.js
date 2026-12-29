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
    <>
      {/* Blue behind the bar at the top of the page. It scrolls away, the bar stays.
          1px taller than the bar's space, so no white line shows above the next section. */}
      <div className="-mb-[calc(5rem+1px)] h-[calc(5rem+1px)] shrink-0 bg-brand lg:-mb-[calc(6.5rem+1px)] lg:h-[calc(6.5rem+1px)]" />
      <header className="pointer-events-none sticky top-0 z-10 px-4 pt-4 lg:pt-6">
        <div className="pointer-events-auto mx-auto flex h-16 max-w-280 items-center justify-between rounded-bar bg-white px-4 shadow-lg shadow-brand-dark/20 sm:px-6 lg:h-20">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5">
            <Crest />
            <span className="font-heading text-2xl leading-none sm:text-[1.6875rem] font-medium whitespace-nowrap">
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
    </>
  );
}
