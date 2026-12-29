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
      <section aria-label="News and events" className="page-width py-8 lg:py-12">
        <ul>
          {news.map(({ date, title, text }) => (
            <li
              key={title}
              className="grid gap-x-12 gap-y-2 border-rule py-8 not-first:border-t md:grid-cols-[1fr_3fr] lg:py-10"
            >
              <time
                dateTime={date}
                className="pt-1 text-lg font-medium text-brand"
              >
                {fullDate.format(new Date(date))}
              </time>
              <div>
                <h2 className="font-heading text-[1.75rem] leading-tight">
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
