import PageHeader from "@/components/PageHeader";
import VisitBanner from "@/components/VisitBanner";
import { news } from "@/content/news";
import { fullDate } from "@/lib/dates";

export const metadata = {
  title: "News",
  description: "News and coming events at Skylark College.",
};

export default function NewsPage() {
  return (
    <>
      <PageHeader {...metadata} />
      <section aria-label="News and events" className="page-width py-16 lg:py-26">
        <ul className="border-b border-rule">
          {news.map(({ date, title, text }) => (
            <li
              key={title}
              className="grid gap-3 border-t border-rule py-8 lg:grid-cols-[1fr_2fr] lg:gap-17.5 lg:py-10"
            >
              <time
                dateTime={date}
                className="font-heading text-subtitle font-medium text-brand"
              >
                {fullDate.format(new Date(date))}
              </time>
              <div>
                <h2 className="font-heading text-subtitle font-medium">
                  {title}
                </h2>
                <p className="mt-2 text-lg text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <VisitBanner />
    </>
  );
}
