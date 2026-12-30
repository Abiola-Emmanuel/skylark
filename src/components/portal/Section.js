import Link from "next/link";

export const linkStyle = "font-semibold text-brand underline underline-offset-4 hover:text-brand-dark";

export const Empty = ({ children }) => (
  <p className="rounded-panel bg-tint p-5 text-ink-soft">{children}</p>
);

// One part of Home. href and more are for a link to the whole list.
export default function Section({ title, href, more, className = "", children }) {
  return (
    <section className={className}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="headline text-3xl">{title}</h2>
        {href && (
          <Link href={href} className={`py-1 ${linkStyle}`}>
            {more}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
