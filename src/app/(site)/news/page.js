import PageHeader from "@/components/PageHeader";
import VisitBanner from "@/components/VisitBanner";
import { news } from "@/content/news";
import { monthYear } from "@/lib/dates";

export const metadata = {
  title: "News",
  description: "News and coming events at Skylark College.",
};

export default function NewsPage() {
  return (
    <>
      <PageHeader {...metadata} />
      <section
        aria-label="News and events"
        className="px-side pb-[clamp(3rem,6vw,5.5rem)] text-lg"
      >
        <ul>
          {news.map(({ date, title, text }) => (
            <li
              key={title}
              className="grid gap-x-[6vw] gap-y-8 border-t border-rule py-[clamp(2.5rem,5vw,4.5rem)] min-[700px]:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
            >
              <time dateTime={date}>
                <span className="block font-heading text-[clamp(8rem,19vw,19rem)] leading-[0.8] font-bold tracking-[-0.05em] text-brand">
                  {new Date(date).getUTCDate()}
                </span>{" "}
                <span className="mt-6 block text-subtitle font-bold">
                  {monthYear.format(new Date(date))}
                </span>
              </time>
              <div>
                <h2 className="headline mb-5 text-[clamp(2.5rem,6vw,5.5rem)]">
                  {title}
                </h2>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <VisitBanner />
    </>
  );
}
