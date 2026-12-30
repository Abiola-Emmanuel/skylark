"use client";

import Link from "next/link";
import Field from "@/components/Field";
import { useLoad } from "@/lib/admin/api";
import { checkLesson, checkLessonSubject, days, periods } from "@/lib/forms/admin";
import Button from "./Button";
import { ConfirmDialog, FormDialog } from "./Dialog";
import { ClassTabs, useList, Waiting } from "./List";
import Notice, { useDone } from "./Notice";
import Table from "./Table";
import Title from "./Title";

const rows = periods.map((period) => ({ id: period }));

export default function Timetable({ title }) {
  const choices = useLoad("choices");
  const week = useList("timetable");
  // open is { action, lesson }, where action is "edit" or "delete". A lesson without an id is a free period.
  const { open, setOpen, close, done, notice, setNotice } = useDone(week.reload);
  const { action, lesson } = open ?? {};

  const { classes = [] } = choices.data ?? {};
  const { lessons = [], subjects = [] } = week.data ?? {};
  const current = classes.find(({ id }) => String(id) === week.params.get("class_id")) ?? classes[0];
  const subjectOf = (row) => subjects.find(({ subject_id }) => subject_id === row.subject_id);
  const when = lesson && `${days[lesson.day - 1]}, period ${lesson.period}`;

  function slot(day, period) {
    const found = lessons.find((row) => row.day === day && row.period === period);
    const taken = found && subjectOf(found);
    const name = `${days[day - 1]}, period ${period}`;
    return (
      <button
        type="button"
        aria-label={taken ? `${name}: ${taken.subject.name}, ${taken.teacher.full_name}. Change` : `${name}: free. Add a lesson`}
        onClick={() => setOpen({ action: "edit", lesson: found ?? { day, period } })}
        className={`block w-full cursor-pointer rounded-control border px-3 py-2 text-left outline-brand hover:border-brand hover:text-brand ${taken ? "border-rule bg-tint" : "border-dashed border-ink-soft text-ink-soft"}`}
      >
        {taken ? (
          <>
            <span className="block font-semibold">{taken.subject.name}</span>
            <span className="block text-sm">{taken.teacher.full_name || "No name"}</span>
          </>
        ) : (
          "Add"
        )}
      </button>
    );
  }

  const columns = [
    { label: "Period", cell: ({ id }) => <span className="font-semibold">{id}</span> },
    ...days.map((label, index) => ({
      label,
      width: "@4xl:w-1/5",
      cell: ({ id }) => slot(index + 1, id),
    })),
  ];

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        One week for each class. A teacher cannot be in two classes at the same time.
      </p>
      {!current && <Waiting from={choices} />}
      {current && <ClassTabs classes={classes} params={week.params} />}
      {current && !week.data && <Waiting from={week} />}
      {current && week.data && !subjects.length && (
        <p className="mt-8 rounded-panel bg-tint p-6 text-ink-soft">
          {current.name} has no subjects yet.{" "}
          <Link
            href={`/admin/teaching?class_id=${current.id}`}
            className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark"
          >
            Add them in Teaching first
          </Link>
        </p>
      )}
      {current && subjects.length > 0 && (
        <div className="mt-6">
          <Table caption={`${title}, ${current.name}`} columns={columns} rows={rows} />
        </div>
      )}

      {action === "edit" && (
        <FormDialog
          title={`${current.name}: ${when}`}
          send={lesson.id ? ["patch", `timetable/${lesson.id}`] : ["post", "timetable"]}
          check={lesson.id ? checkLessonSubject : checkLesson}
          onClose={close}
          onDone={(values) => done(`Saved. ${current.name} has ${subjectOf(values).subject.name} on ${when}.`)}
        >
          {(errors) => (
            <>
              <input type="hidden" name="class_id" value={current.id} />
              <input type="hidden" name="day" value={lesson.day} />
              <input type="hidden" name="period" value={lesson.period} />
              <Field
                as="select"
                label="Subject"
                name="subject_id"
                defaultValue={lesson.subject_id}
                required
                hint={`Only the subjects ${current.name} has in Teaching.`}
                error={errors.subject_id}
              >
                <option value="">Choose a subject</option>
                {subjects.map(({ subject_id, subject, teacher }) => (
                  <option key={subject_id} value={subject_id}>
                    {subject.name} ({teacher.full_name || "No name"})
                  </option>
                ))}
              </Field>
              {lesson.id && (
                <div>
                  <Button look="danger" onClick={() => setOpen({ action: "delete", lesson })}>
                    Take this lesson out
                  </Button>
                </div>
              )}
            </>
          )}
        </FormDialog>
      )}
      {action === "delete" && (
        <ConfirmDialog
          title={`Take ${subjectOf(lesson).subject.name} out?`}
          button="Yes, take it out"
          change={["delete", `timetable/${lesson.id}`]}
          onClose={close}
          onDone={() => done(`${current.name} is now free on ${when}.`)}
        >
          {current.name} will be free on {when}.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
