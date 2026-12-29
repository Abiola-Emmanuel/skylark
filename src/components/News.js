import { news } from "@/content/news";
import { shortDate } from "@/lib/dates";

export default function News() {
  return (
    <section id="news">
      <div className="page-width section-space">
        <h2 className="font-heading text-title">News and events</h2>
        <ul className="mt-10 border-b border-rule">
          {news.map(({ date, title, text }) => (
            <li
              key={title}
              className="grid gap-x-10 gap-y-1 border-t border-rule py-6 md:grid-cols-[8rem_1fr_1.4fr] md:items-baseline"
            >
              <time
                dateTime={date}
                className="text-lg font-medium whitespace-nowrap text-brand"
              >
                {shortDate.format(new Date(date))}
              </time>
              <h3 className="font-heading text-subtitle">{title}</h3>
              <p className="text-lg text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
