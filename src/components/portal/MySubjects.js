"use client";

import Link from "next/link";
import { Waiting } from "@/components/admin/List";
import Title from "@/components/admin/Title";
import { useLoad } from "@/lib/admin/api";
import { days } from "@/lib/forms/admin";
import { Empty, linkStyle } from "./Section";

const list = new Intl.ListFormat("en-GB");

export default function MySubjects({ title }) {
  const mine = useLoad("subjects");
  const { subjects } = mine.data ?? {};

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">What your class learns now.</p>
      {!subjects && <Waiting from={mine} />}
      {subjects?.length === 0 && (
        <div className="mt-8">
          <Empty>Your class has no subjects yet. The school office adds them.</Empty>
        </div>
      )}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {subjects?.map((subject) => (
          <li key={subject.id} className="flex flex-col items-start rounded-panel bg-brand-pale p-5">
            <h2 className="headline text-2xl wrap-anywhere">{subject.name}</h2>
            <p className="mt-2 mb-4">
              {subject.days.length
                ? list.format([...new Set(subject.days)].map((day) => days[day - 1]))
                : "Not in the timetable yet"}
            </p>
            <Link href={`/portal/notes?subject_id=${subject.id}`} className={`mt-auto py-1 ${linkStyle}`}>
              Notes<span className="sr-only"> for {subject.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
