"use client";

import Link from "next/link";
import ButtonLink from "./ButtonLink";

// The browser's own popover gives us Escape, click outside and focus return.
export default function MobileMenu({ links }) {
  return (
    <div className="lg:hidden">
      <button
        type="button"
        popoverTarget="mobile-menu"
        aria-label="Menu"
        className="-mr-2.5 block cursor-pointer p-2.5"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6 stroke-current stroke-2"
          aria-hidden="true"
        >
          <path d="M2 5h20M2 12h20M2 19h20" />
        </svg>
      </button>

      <nav
        id="mobile-menu"
        popover="auto"
        aria-label="Main"
        className="absolute inset-x-0 top-20 bottom-auto w-full border-y border-rule bg-white text-ink"
        onClick={(event) => {
          // Moving to another page keeps the header, so close the menu here.
          if (event.target.closest("a")) event.currentTarget.hidePopover();
        }}
      >
        <ul className="page-width py-3">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="block py-3 text-lg font-medium hover:text-brand"
              >
                {label}
              </Link>
            </li>
          ))}
          <li className="py-3 sm:hidden">
            <ButtonLink
              href="/book-a-visit"
              variant="header"
              className="block"
            >
              Book a visit
            </ButtonLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
