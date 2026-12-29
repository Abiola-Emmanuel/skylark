import Link from "next/link";

const variants = {
  header: "rounded-bar border-brand bg-brand px-5 py-2.5 text-white outline-brand hover:bg-brand-shade",
  light: "rounded-control border-white bg-white px-7 py-4 text-brand outline-white hover:bg-brand-pale",
  outline: "rounded-control border-white px-7 py-4 text-white hover:bg-brand-shade",
};

export default function ButtonLink({ href, variant, className = "", children }) {
  return (
    <Link
      href={href}
      className={`border-[1.5px] text-center font-semibold whitespace-nowrap ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
