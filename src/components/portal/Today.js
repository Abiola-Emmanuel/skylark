import { schoolDay } from "@/content/schoolDay";
import Section, { Empty } from "./Section";

// Today's lessons with big times. Teachers also see which class.
export default function Today({ lessons, isTeacher }) {
  return (
    <Section title="Today's lessons" href="/portal/timetable" more="Whole week">
      {!lessons.length && <Empty>You have no lessons today.</Empty>}
      <ol className="grid gap-3">
        {lessons.map(({ period, subject, class: name }) => {
          const { start, end } = schoolDay.find((part) => part.period === period);
          return (
            <li key={period} className="flex items-center gap-5 rounded-panel bg-brand-pale px-5 py-4">
              <span className="headline w-20 shrink-0 text-3xl font-bold text-brand">{start}</span>
              <span className="min-w-0">
                <span className="block text-lg font-semibold wrap-anywhere">{subject}</span>
                <span className="block text-ink-soft">
                  {isTeacher && `${name}, `}until {end}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
