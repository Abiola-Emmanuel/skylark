"use client";

import { useState } from "react";
import { Waiting } from "@/components/admin/List";
import Title from "@/components/admin/Title";
import Field from "@/components/Field";
import { useLoad } from "@/lib/admin/api";
import { maxExam, maxTest } from "@/lib/forms/portal";
import { terms } from "@/lib/forms/admin";
import { average, letterGrade } from "@/lib/portal";
import { Empty } from "./Section";

function Grade({ grade: { subject, test, exam, total } }) {
  const { letter, word } = letterGrade(total);
  return (
    <li className="rounded-panel border border-rule p-5">
      <h2 className="text-lg font-semibold wrap-anywhere">{subject.name}</h2>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p>
          <span className="headline text-6xl font-bold text-brand">{total}</span>
          <span className="text-ink-soft"> of 100</span>
        </p>
        <p className="text-right">
          <span className="headline block text-4xl font-bold">{letter}</span>
          <span className="mt-1 block text-ink-soft">{word}</span>
        </p>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-8 border-t border-rule pt-3">
        {[
          ["Test", test, maxTest],
          ["Exam", exam, maxExam],
        ].map(([name, score, max]) => (
          <div key={name} className="flex gap-2">
            <dt className="text-ink-soft">{name}</dt>
            <dd>
              <strong>{score}</strong> of {max}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

export default function MyGrades({ title }) {
  const mine = useLoad("my-grades");
  // Empty until the student chooses, and then the page shows the term now.
  const [chosen, setChosen] = useState({});
  const { now, grades } = mine.data ?? {};

  if (!grades)
    return (
      <>
        <Title>{title}</Title>
        <Waiting from={mine} />
      </>
    );

  const { school_year, term } = { ...now, ...chosen };
  const years = [...new Set([now.school_year, ...grades.map((grade) => grade.school_year)])].sort().reverse();
  const shown = grades.filter((grade) => grade.school_year === school_year && grade.term === term);

  return (
    <>
      <Title>{title}</Title>
      <div className="mt-6 grid max-w-120 grid-cols-2 gap-4">
        <Field
          as="select"
          label="School year"
          name="school_year"
          value={school_year}
          onChange={(event) => setChosen({ school_year: event.target.value, term })}
        >
          {years.map((year) => (
            <option key={year}>{year}</option>
          ))}
        </Field>
        <Field
          as="select"
          label="Term"
          name="term"
          value={term}
          onChange={(event) => setChosen({ school_year, term: Number(event.target.value) })}
        >
          {terms.map((number) => (
            <option key={number} value={number}>
              Term {number}
            </option>
          ))}
        </Field>
      </div>

      <div role="status" className="mt-8">
        {shown.length === 0 && (
          <Empty>
            <strong className="block text-lg text-ink">Nothing is published yet</strong>
            Your teachers have not published any grades for {school_year}, term {term}. You will see them here as
            soon as they do.
          </Empty>
        )}
        {shown.length > 0 && (
          <div className="rounded-panel bg-brand p-6 text-white">
            <p className="text-lg">
              Your average for {school_year}, term {term}
            </p>
            <p className="headline mt-3 text-7xl font-bold">{average(shown.map(({ total }) => total))}</p>
            <p className="mt-3">
              From {shown.length} {shown.length === 1 ? "subject" : "subjects"} published so far
            </p>
          </div>
        )}
      </div>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((grade) => (
          <Grade key={grade.id} grade={grade} />
        ))}
      </ul>
    </>
  );
}
