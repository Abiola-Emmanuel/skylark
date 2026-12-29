"use client";

import ButtonLink from "./ButtonLink";
import { Skylark } from "./Crest";
import NavLink from "./NavLink";

// The browser's own popover gives us Escape, click outside and focus return.
// The opening animation is in globals.css.
export default function MobileMenu({ links }) {
  return (
    <div className="lg:hidden">
      <button
        type="button"
        popoverTarget="mobile-menu"
        aria-label="Menu"
        className="menu-button -mr-2.5 block cursor-pointer rounded-bar p-2.5 -outline-offset-2"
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

      {/* Starts at the middle of the bar (top-12) and is see-through there (pt-8), so the two join. */}
      <nav
        id="mobile-menu"
        popover="auto"
        aria-label="Main"
        className="menu-panel pointer-events-none fixed inset-x-4 top-12 bottom-auto w-auto overflow-visible bg-transparent pt-8 text-ink"
        onClick={(event) => {
          // Moving to another page keeps the header, so close the menu here.
          if (event.target.closest("a")) event.currentTarget.hidePopover();
        }}
      >
        <ul className="pointer-events-auto relative max-h-[calc(100dvh-6.5rem)] overflow-y-auto pb-2">
          {links.map(({ href, label }, index) => (
            <li
              key={href}
              style={{ "--row": index }}
              className="h-14 border-rule not-first:border-t"
            >
              <NavLink
                href={href}
                className="flex h-full items-center px-4 text-lg font-medium -outline-offset-6 sm:px-6"
              >
                {label}
              </NavLink>
            </li>
          ))}
          <li
            style={{ "--row": links.length }}
            className="flex h-18 items-center border-t border-rule px-4 sm:hidden"
          >
            <ButtonLink href="/book-a-visit" variant="header">
              Book a visit
            </ButtonLink>
          </li>
        </ul>
        <Skylark className="menu-bird absolute -top-6.5 left-4 fill-brand sm:left-6" />
      </nav>
    </div>
  );
}
