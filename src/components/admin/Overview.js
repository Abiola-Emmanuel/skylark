"use client";

import Link from "next/link";
import { useLoad } from "@/lib/admin/api";
import { Waiting } from "./List";
import Title from "./Title";

const cards = [
  { name: "waiting", href: "/admin/people", one: "person waiting for approval", many: "people waiting for approval" },
  { name: "visits", href: "/admin/visits?status=new", one: "new visit request", many: "new visit requests" },
  { name: "messages", href: "/admin/messages?show=unread", one: "unread message", many: "unread messages" },
];

export default function Overview({ title }) {
  const overview = useLoad("overview");
  const { data } = overview;

  return (
    <>
      <Title>{title}</Title>
      {!data && <Waiting from={overview} />}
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
