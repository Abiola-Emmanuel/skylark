import Link from "next/link";

const variants = {
  header: "bg-brand px-5 py-2.5 text-white outline-brand hover:bg-brand-dark",
  main: "bg-brand px-7 py-4 text-white outline-brand hover:bg-brand-dark",
  outline: "inset-ring inset-ring-brand px-7 py-4 text-brand hover:bg-tint",
  // For blue backgrounds.
  light: "bg-white px-7 py-4 text-brand outline-white hover:bg-brand-pale",
};

export default function ButtonLink({ href, variant, className = "", children }) {
  return (
    <Link href={href} className={`button ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
