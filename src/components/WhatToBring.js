import { entranceExam } from "@/content/news";
import { fullDate } from "@/lib/dates";

const items = [
  "Birth certificate",
  "Last school report",
  "2 passport photographs",
];

// No space at the bottom: the Questions section below brings its own.
export default function WhatToBring() {
  return (
    <section
      id="what-to-bring"
      className="page-width grid gap-14 pt-16 lg:grid-cols-2 lg:gap-20 lg:pt-26"
    >
      <div>
        <h2 className="font-heading text-title font-medium">What to bring</h2>
        <ul className="mt-8 border-b border-rule text-lg">
          {items.map((item) => (
            <li key={item} className="border-t border-rule py-4">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="font-heading text-title font-medium">
          Entrance examination
        </h2>
        <div className="mt-8 border-t-2 border-ink pt-5">
          <time
            dateTime={entranceExam.date}
            className="block font-heading text-[2.875rem] leading-[1.1] font-medium text-brand"
          >
            {fullDate.format(new Date(entranceExam.date))}
          </time>
          <h3 className="mt-3 font-heading text-subtitle font-medium">
            {entranceExam.title}
          </h3>
          <p className="mt-2 text-lg text-ink-soft">{entranceExam.text}</p>
        </div>
      </div>
    </section>
  );
}
