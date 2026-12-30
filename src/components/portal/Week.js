"use client";

import { Waiting } from "@/components/admin/List";
import Title from "@/components/admin/Title";
import { schoolDay } from "@/content/schoolDay";
import { useLoad } from "@/lib/admin/api";
import { days } from "@/lib/forms/admin";
import { Empty, linkStyle } from "./Section";

function Slot({ part, lesson, isTeacher }) {
  const looks = lesson
    ? "border-transparent bg-brand-pale"
    : part.name
      ? "border-transparent text-ink-soft"
      : "border-dashed border-rule text-ink-soft";

  return (
    <li className={`flex gap-3 rounded-control border px-4 py-2.5 lg:block lg:px-3 ${looks}`}>
      <span className="w-28 shrink-0 whitespace-nowrap text-ink-soft tabular-nums lg:text-sm">
        {part.start} to {part.end}
      </span>
      <span className="block min-w-0 wrap-anywhere">
        {lesson ? <span className="font-semibold">{lesson.subject}</span> : (part.name ?? "Free")}
        {lesson && isTeacher && <span className="block">{lesson.class}</span>}
      </span>
    </li>
  );
}

// Five lists, one for each day. Side by side on a computer, where the rows line up, and one under the other on a phone.
export default function Week({ title, role }) {
  const week = useLoad("timetable");
  const { today, lessons } = week.data ?? {};
  const isTeacher = role === "teacher";

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">{isTeacher ? "Your lessons in one week." : "The lessons of your class in one week."}</p>
      {!lessons && <Waiting from={week} />}
      {lessons?.length === 0 && (
        <div className="mt-8">
          <Empty>There are no lessons in your timetable yet. The school office adds them.</Empty>
        </div>
      )}
      {lessons?.length > 0 && (
        <>
          <nav aria-label="Days" className="mt-5 lg:hidden">
            <ul className="flex flex-wrap gap-x-5">
              {days.map((day) => (
                <li key={day}>
                  <a href={`#${day}`} aria-label={day} className={`block py-2 ${linkStyle}`}>
                    {day.slice(0, 3)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-5 lg:grid-rows-[repeat(10,auto)] lg:gap-x-3 lg:gap-y-2">
            {days.map((day, index) => (
              <section
                key={day}
                aria-labelledby={day}
                className="grid gap-2 lg:row-span-10 lg:grid-rows-subgrid"
              >
                <h2 id={day} className="headline flex scroll-mt-4 flex-wrap items-center gap-x-3 gap-y-1 py-1 text-2xl">
                  {day}
                  {today === index + 1 && (
                    <span className="rounded-control bg-brand px-2 py-1 font-sans text-sm tracking-normal text-white">
                      Today
                    </span>
                  )}
                </h2>
                <ol className="grid gap-2 lg:row-span-9 lg:grid-rows-subgrid">
                  {schoolDay.map((part) => (
                    <Slot
                      key={part.start}
                      part={part}
                      lesson={lessons.find((row) => row.day === index + 1 && row.period === part.period)}
                      isTeacher={isTeacher}
                    />
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
