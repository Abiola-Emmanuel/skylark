import { entranceExam } from "@/content/news";
import { monthYear } from "@/lib/dates";

const items = [
  "Birth certificate",
  "Last school report",
  "2 passport photographs",
];

export default function WhatToBring() {
  const examDay = new Date(entranceExam.date);

  return (
    <section id="what-to-bring" className="grid text-lg min-[800px]:grid-cols-2">
      <div className="wide-section">
        <h2 className="headline text-[clamp(2.5rem,6vw,5.5rem)]">
          What to bring
        </h2>
        <ul className="mt-14 border-b border-rule text-subtitle font-semibold">
          {items.map((item) => (
            <li key={item} className="border-t border-rule py-6">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col justify-between gap-14 bg-brand px-[clamp(1.25rem,4vw,4rem)] py-[clamp(5rem,8vw,7.5rem)] text-white">
        <h2 className="headline text-[2.5rem]">Entrance examination</h2>
        <div>
          <time dateTime={entranceExam.date} className="headline block font-bold">
            <span className="block text-[clamp(9rem,22vw,22rem)] leading-[0.8] tracking-[-0.05em]">
              {examDay.getUTCDate()}
            </span>{" "}
            <span className="mt-6 block text-[clamp(2.5rem,5.4vw,5rem)]">
              {monthYear.format(examDay)}
            </span>
          </time>
          <h3 className="mt-8 mb-1.5 text-subtitle">{entranceExam.title}</h3>
          <p>{entranceExam.text}</p>
        </div>
      </div>
    </section>
  );
}
