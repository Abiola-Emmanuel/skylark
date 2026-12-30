"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { pageSize } from "@/lib/forms/admin";
import { useLoad } from "@/lib/admin/api";
import Button from "./Button";
import Problem from "./Problem";

// The tab, search words and page number live in the web address, so Back and reload keep them.
export function useList(path) {
  const params = useSearchParams();
  const page = Number(params.get("page") ?? 1);
  const list = useLoad(params.size ? `${path}?${params}` : path);
  return { ...list, params, page };
}

// Links that choose which rows to show. choices: [[value, label]]. The first one is where the page starts.
export function Tabs({ label, name, choices, params }) {
  const current = params.get(name) ?? choices[0][0];

  return (
    <nav aria-label={label} className="mt-6 border-b border-rule">
      <ul className="flex flex-wrap gap-x-6">
        {choices.map(([value, text]) => {
          const next = new URLSearchParams(params);
          next.set(name, value);
          next.delete("page");
          return (
            <li key={value}>
              <Link
                href={`?${next}`}
                aria-current={value === current ? "page" : undefined}
                className="-mb-px block border-b-4 border-transparent py-2.5 hover:text-brand aria-[current=page]:border-brand aria-[current=page]:font-bold aria-[current=page]:text-brand"
              >
                {text}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Pages({ page, total, params }) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  const link = (to, text) => {
    const next = new URLSearchParams(params);
    next.set("page", to);
    return (
      <Link href={`?${next}`} className="py-2 font-semibold text-brand underline underline-offset-4 hover:text-brand-dark">
        {text}
      </Link>
    );
  };

  return (
    <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-x-6">
      <p className="py-2 text-ink-soft">
        {first} to {last} of {total}
      </p>
      {page > 1 && link(page - 1, "Previous page")}
      {last < total && link(page + 1, "Next page")}
    </nav>
  );
}

// Loading, failed, empty, or the rows with page links under them. list comes from useList.
export default function List({ list, empty, children }) {
  const { data, error, reload, params, page } = list;
  // The last row of a later page was deleted.
  const pastEnd = page > 1 && data?.rows.length === 0;

  useEffect(() => {
    if (!pastEnd) return;
    const next = new URLSearchParams(params);
    next.delete("page");
    window.history.replaceState(null, "", `?${next}`);
  }, [pastEnd, params]);

  if (error)
    return (
      <Problem>
        <p className="mb-3">{error}</p>
        <Button onClick={reload}>Try again</Button>
      </Problem>
    );
  if (!data || pastEnd)
    return (
      <p role="status" className="mt-8 text-ink-soft">
        Loading...
      </p>
    );
  if (!data.rows.length)
    return <p className="mt-8 rounded-panel bg-tint p-6 text-ink-soft">{empty}</p>;

  return (
    <div className="mt-6">
      {children}
      <Pages page={page} total={data.total} params={params} />
    </div>
  );
}
