import { entranceExam } from "@/content/news";
import { fullDate } from "@/lib/dates";

const items = [
  "Birth certificate",
  "Last school report",
  "2 passport photographs",
];

export default function WhatToBring() {
  return (
    <section id="what-to-bring">
      <div className="page-width section-space grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-heading text-title">What to bring</h2>
          <ul className="mt-8 border-b border-rule text-lg">
            {items.map((item) => (
              <li key={item} className="border-t border-rule py-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-title">Entrance examination</h2>
          <div className="mt-8 rounded-panel border border-rule bg-tint p-6 sm:p-8">
            <time
              dateTime={entranceExam.date}
              className="block font-heading text-[2rem] leading-tight font-semibold text-brand"
            >
              {fullDate.format(new Date(entranceExam.date))}
            </time>
            <h3 className="mt-4 font-heading text-subtitle">
              {entranceExam.title}
            </h3>
            <p className="mt-1 text-lg text-ink-soft">{entranceExam.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
