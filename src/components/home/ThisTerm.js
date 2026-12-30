import { news } from "@/content/news";
import { monthName } from "@/lib/dates";

export default function ThisTerm() {
  return (
    <section id="news" className="wide-section text-lg">
      <h2 className="headline mb-14 text-[clamp(2.5rem,6vw,5.5rem)]">
        This term
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17.5rem),1fr))] gap-10">
        {news.map(({ date, title, text }) => (
          <li key={title}>
            <time dateTime={date}>
              <span className="block font-heading text-[clamp(4rem,6.4vw,5.75rem)] leading-none font-bold tracking-[-0.04em] text-brand">
                {new Date(date).getUTCDate()}
              </span>{" "}
              <span className="mt-1 mb-3.5 block font-bold">
                {monthName.format(new Date(date))}
              </span>
            </time>
            <h3 className="mb-1.5 text-subtitle tracking-[-0.01em]">{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
