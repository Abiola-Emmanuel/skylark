"use client";

import ButtonLink from "./ButtonLink";
import NavLink from "./NavLink";

// The browser's own popover gives us Escape, click outside and focus return.
export default function MobileMenu({ links }) {
  return (
    <div className="lg:hidden">
      <button
        type="button"
        popoverTarget="mobile-menu"
        aria-label="Menu"
        className="menu-button -mr-2.5 block cursor-pointer p-2.5 -outline-offset-2"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6 stroke-current stroke-2"
          aria-hidden="true"
        >
          <path d="M2 5h20" />
          <path d="M2 12h20" />
          <path d="M2 19h20" />
        </svg>
      </button>

      {/* top-16.25 is the header's height with its line. */}
      <nav
        id="mobile-menu"
        popover="auto"
        aria-label="Main"
        className="fixed inset-x-0 top-16.25 bottom-auto max-h-[calc(100dvh-4.0625rem)] w-auto overflow-y-auto border-b border-rule bg-white text-ink"
        onClick={(event) => {
          // Moving to another page keeps the header, so close the menu here.
          if (event.target.closest("a")) event.currentTarget.hidePopover();
        }}
      >
        <ul className="page-width py-2">
          {links.map(({ href, label }) => (
            <li key={href} className="border-rule not-first:border-t">
              <NavLink href={href} className="block py-3.5 text-lg font-medium">
                {label}
              </NavLink>
            </li>
          ))}
          <li className="flex border-t border-rule py-4 sm:hidden">
            <ButtonLink
              href="/book-a-visit"
              variant="header"
              className="flex-1"
            >
              Book a visit
            </ButtonLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}
