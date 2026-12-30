"use client";

import Link from "next/link";
import { useLoad } from "@/lib/admin/api";
import Button from "./Button";
import Problem from "./Problem";
import Title from "./Title";

const cards = [
  { name: "waiting", href: "/admin/people", one: "person waiting for approval", many: "people waiting for approval" },
  { name: "visits", href: "/admin/visits?status=new", one: "new visit request", many: "new visit requests" },
  { name: "messages", href: "/admin/messages?show=unread", one: "unread message", many: "unread messages" },
];

export default function Overview({ title }) {
  const { data, error, reload } = useLoad("overview");

  return (
    <>
      <Title>{title}</Title>
      {error && (
        <Problem>
          <p className="mb-3">{error}</p>
          <Button onClick={reload}>Try again</Button>
        </Problem>
      )}
      {!data && !error && (
        <p role="status" className="mt-8 text-ink-soft">
          Loading...
        </p>
      )}
      {data && (
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {cards.map(({ name, href, one, many }) => (
            <li key={name}>
              <Link
                href={href}
                className="block h-full rounded-panel border border-rule bg-tint p-6 outline-brand transition-colors hover:border-brand"
              >
                <span className="headline block text-6xl font-bold text-brand">{data[name]}</span>{" "}
                <span className="mt-3 block text-lg">{data[name] === 1 ? one : many}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
