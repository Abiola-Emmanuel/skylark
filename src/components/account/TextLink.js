import Link from "next/link";

export default function TextLink({ href, children }) {
  return (
    <Link href={href} className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark">
      {children}
    </Link>
  );
}
