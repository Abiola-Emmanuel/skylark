"use client";

import Link from "next/link";
import { Waiting } from "@/components/admin/List";
import { useLoad } from "@/lib/admin/api";
import Greeting from "./Greeting";
import Section, { Empty } from "./Section";
import Today from "./Today";

const counts = ["missing", "draft", "published"];

export default function TeacherHome(greeting) {
  const home = useLoad("home");
  const { data } = home;

  return (
    <>
      <Greeting {...greeting} />
      {!data && <Waiting from={home} />}
      {data && (
        <div className="mt-10 grid gap-x-10 gap-y-12 xl:grid-cols-[1fr_2fr]">
          <Today lessons={data.lessons} isTeacher />
          <Section title="Your classes">
            {!data.jobs.length && (
              <Empty>You have no classes yet. The school office adds them for you.</Empty>
            )}
            {data.jobs.length > 0 && (
              <p className="mb-4 text-ink-soft">
                Grades for {data.term.school_year}, term {data.term.term}. Choose a class to enter them.
              </p>
            )}
            <ul className="grid gap-3 md:grid-cols-2">
              {data.jobs.map((job) => (
                <li key={`${job.class_id}/${job.subject_id}`}>
                  <Link
                    href={`/portal/grades?class_id=${job.class_id}&subject_id=${job.subject_id}`}
                    className="block h-full rounded-panel border border-rule bg-tint p-5 outline-brand transition-colors hover:border-brand"
                  >
                    <span className="block text-lg font-semibold wrap-anywhere">
                      {job.class.name} {job.subject.name}
                    </span>{" "}
                    <span className="mt-4 grid grid-cols-3 gap-3">
                      {counts.map((name) => (
                        <span key={name}>
                          <span className="headline block text-4xl font-bold text-brand">{job[name]}</span>{" "}
                          <span className="mt-1 block text-ink-soft">{name}</span>{" "}
                        </span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}
    </>
  );
}
