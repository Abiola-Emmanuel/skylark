import { news } from "@/content/news";
import { shortDate } from "@/lib/dates";

export default function News() {
  return (
    <section id="news" className="page-width pb-16 lg:pb-26">
      <h2 className="font-heading text-title font-medium">News and events</h2>
      <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
        {news.map(({ date, title, text }) => (
          <li key={title} className="border-t-2 border-ink pt-5">
            <time
              dateTime={date}
              className="block font-heading text-[2.875rem] leading-[1.1] font-medium text-brand"
            >
              {shortDate.format(new Date(date))}
            </time>
            <h3 className="mt-3 font-heading text-subtitle font-medium">
              {title}
            </h3>
            <p className="mt-2 text-lg text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
