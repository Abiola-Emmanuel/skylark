"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A main menu link that shows, and tells screen readers, when you are on its page.
export default function NavLink({ href, className, children }) {
  return (
    <Link
      href={href}
      aria-current={usePathname() === href ? "page" : undefined}
      className={`decoration-2 underline-offset-8 transition-colors hover:text-brand aria-[current=page]:text-brand aria-[current=page]:underline ${className}`}
    >
      {children}
    </Link>
  );
}
