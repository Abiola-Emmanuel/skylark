"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Button from "@/components/admin/Button";
import { ConfirmDialog } from "@/components/admin/Dialog";
import { Waiting } from "@/components/admin/List";
import Notice, { useDone } from "@/components/admin/Notice";
import Problem from "@/components/admin/Problem";
import Title from "@/components/admin/Title";
import Field from "@/components/Field";
import { useLoad, useSave } from "@/lib/admin/api";
import { checkGradeChanges, checkScore, maxExam, maxTest } from "@/lib/forms/portal";
import { termsUpTo } from "@/lib/portal";
import { jobKey, jobName, JobOptions } from "./jobs";
import { Empty } from "./Section";
import { useLeaveWarning } from "./useLeaveWarning";

const boxes = [
  { name: "test", label: "Test", max: maxTest },
  { name: "exam", label: "Exam", max: maxExam },
];

const seenOf = ({ test, exam, published }) => ({ test, exam, published });
const isSame = (a, b) => a.test === b.test && a.exam === b.exam && a.published === b.published;
const isEmpty = ({ test, exam }) => test === null && exam === null;
const isFull = ({ test, exam }) => test !== null && exam !== null;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const statusOf = (row) => (row.published ? "Published" : isEmpty(row) ? "Missing" : "Draft");

// Puts what was typed on top of what is saved. typed is { test, exam, seen }, where seen is
// what was saved when the teacher started to type in this row.
function withTyped(row, typed) {
  const texts = typed ?? { test: String(row.test ?? ""), exam: String(row.exam ?? "") };
  const scores = boxes.map(({ name, max }) => checkScore(texts[name], max));
  const unsaved = boxes.some(({ name }, index) => scores[index].error || scores[index].value !== row[name]);
  return {
    ...row,
    texts,
    unsaved,
    total: scores.every(({ value }) => value !== null && value !== undefined)
      ? scores[0].value + scores[1].value
      : null,
    changedElsewhere: unsaved && Boolean(typed) && !isSame(typed.seen, row),
  };
}

function Row({ row, editable, errors, onType, onUndo }) {
  const { student_id, name, texts } = row;
  const problems = [
    ...boxes.map((box) => [`${student_id}.${box.name}`, box.label]),
    [student_id, ""],
  ].filter(([key]) => errors[key]);
  const helpId = `${student_id}-help`;

  return (
    <>
      <tr className="border-t border-rule">
        <th scope="row" className="py-3 pr-2 font-semibold wrap-anywhere">
          {name}
          <span className="block text-sm font-normal text-ink-soft">
            {row.unsaved ? <strong className="text-brand">Not saved</strong> : statusOf(row)}
          </span>
        </th>
        {boxes.map(({ name: box, label }) => (
          <td key={box} className="py-3 pr-2 text-lg tabular-nums">
            {editable ? (
              <input
                name={`${student_id}.${box}`}
                value={texts[box]}
                onChange={(event) => onType(row, box, event.target.value)}
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                aria-label={`${label}, ${name}`}
                aria-invalid={errors[`${student_id}.${box}`] ? true : undefined}
                aria-describedby={problems.length || row.changedElsewhere ? helpId : undefined}
                className="h-12 w-full scroll-mb-60 rounded-control border border-ink-soft bg-white text-center text-lg hover:border-brand focus:border-brand focus:outline-2 focus:-outline-offset-1 focus:outline-brand aria-invalid:border-2 aria-invalid:border-alert"
              />
            ) : (
              (row[box] ?? "None")
            )}
          </td>
        ))}
        <td className="headline py-3 text-right text-3xl font-bold text-brand tabular-nums">
          {row.total ?? <span className="font-sans text-base font-normal text-ink-soft">None</span>}
        </td>
      </tr>
      {(problems.length > 0 || row.changedElsewhere) && (
        <tr>
          <td colSpan={4} id={helpId} className="pb-3">
            {problems.map(([key, label]) => (
              <p key={key} className="font-medium text-alert">
                {label && `${label}: `}
                {errors[key]}
              </p>
            ))}
            {row.changedElsewhere && (
              <div className="rounded-control border border-brand p-3">
                <p>
                  <strong>Changed somewhere else.</strong> Now saved: test {row.test ?? "empty"}, exam{" "}
                  {row.exam ?? "empty"}, {statusOf(row).toLowerCase()}. Save again to use your numbers instead.
                </p>
                <div className="mt-2">
                  <Button aria-label={`Use the saved numbers of ${name}`} onClick={() => onUndo(row)}>
                    Use the saved ones
                  </Button>
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

// Publishes or unpublishes the whole class, after a question.
function PublishDialog({ publish, rows, job, change, onDone, onClose }) {
  const missing = rows.filter((row) => !isFull(row));
  const changing = rows.filter((row) => row.published !== publish && isFull(row));
  const body = change(changing.map((row) => ({ ...seenOf(row), student_id: row.student_id, published: publish, was: seenOf(row) })));

  return (
    <ConfirmDialog
      title={publish ? `Publish ${plural(changing.length, "grade")}?` : `Unpublish ${plural(changing.length, "grade")}?`}
      button={publish ? "Yes, publish" : "Yes, unpublish"}
      look={publish ? "main" : "danger"}
      change={["patch", "class-grades", body]}
      onClose={onClose}
      onDone={() => onDone(`${jobName(job)}: ${plural(changing.length, "grade")} ${publish ? "published" : "unpublished"}.`)}
    >
      <p>
        {publish
          ? `Each student in ${job.class.name} can see their own ${job.subject.name} grade at once.`
          : `Students in ${job.class.name} can no longer see their ${job.subject.name} grade. The numbers stay here as drafts.`}
      </p>
      {publish && missing.length > 0 && (
        <p className="mt-3">
          <strong>Not published, because a score is missing:</strong> {missing.map(({ name }) => name).join(", ")}.
        </p>
      )}
    </ConfirmDialog>
  );
}

function GradeTable({ table, job, typedHere, setTyped }) {
  const { data } = table;
  const { school_year, term, editable } = data;
  const { open, setOpen, close, done, notice, setNotice } = useDone(table.reload);
  const [wrong, setWrong] = useState({});
  // The typed numbers stay, and each row that changed says so.
  const { save, saving, message, errors } = useSave({ keepPage: true, onClash: table.reload });

  const rows = data.rows.map((row) => withTyped(row, typedHere[row.student_id]));
  const unsaved = rows.filter((row) => row.unsaved);
  const drafts = rows.filter((row) => !row.published && !isEmpty(row));
  const published = rows.filter((row) => row.published);
  const livePublished = unsaved.filter((row) => row.published).length;

  const change = (changes) => ({ class_id: job.class_id, subject_id: job.subject_id, school_year, term, changes });

  function type(row, box, text) {
    const seen = row.unsaved ? typedHere[row.student_id].seen : seenOf(row);
    setTyped({ ...typedHere, [row.student_id]: { ...row.texts, [box]: text, seen } });
    setNotice("");
    setWrong((old) => ({ ...old, [`${row.student_id}.${box}`]: undefined }));
  }

  function undo(row) {
    const { [row.student_id]: gone, ...rest } = typedHere;
    setTyped(rest);
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!unsaved.length || saving) return;

    // was is what the page shows as saved now, so another tab's change must have been on the screen.
    const body = change(
      unsaved.map((row) => ({ student_id: row.student_id, ...row.texts, published: row.published, was: seenOf(row) })),
    );
    const found = checkGradeChanges(body).errors;
    setWrong(found);
    const [first] = Object.keys(found);
    if (first) {
      form.elements[first]?.focus();
      // The box may have the focus already, but be under the save bar.
      form.elements[first]?.scrollIntoView({ block: "nearest" });
      return;
    }

    const fresh = await save("patch", "class-grades", body);
    if (!fresh) return;
    table.replace(fresh);
    setTyped({});
    setNotice(`Saved ${plural(unsaved.length, "grade")}.`);
    // The Save button is gone now, so keep the keyboard on the page.
    if (!document.activeElement?.matches("input")) document.getElementById("main").focus({ preventScroll: true });
  }

  if (!rows.length)
    return (
      <Empty>
        {editable
          ? `There are no students in ${job.class.name} yet.`
          : `There are no grades for ${school_year}, term ${term}.`}
      </Empty>
    );

  return (
    <>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        {[
          ["missing", rows.filter((row) => isEmpty(row) && !row.published).length],
          ["draft", drafts.length],
          ["published", published.length],
        ].map(([name, count]) => (
          <div key={name} className="flex flex-col-reverse">
            <dt className="mt-1 text-ink-soft">{name}</dt>
            <dd className="headline text-5xl font-bold text-brand">{count}</dd>
          </div>
        ))}
      </dl>
      {!editable && (
        <p className="mt-6 rounded-panel bg-tint p-5">
          <strong>Read only.</strong> Only grades of {data.now.school_year}, term {data.now.term} can be changed now. To
          correct an older grade, ask the school office.
        </p>
      )}
      {editable && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {unsaved.length > 0 && <p className="text-ink-soft">Save first. Then you can publish.</p>}
          {!unsaved.length && drafts.some(isFull) && (
            <Button look="main" onClick={() => setOpen("publish")}>
              Publish the class
            </Button>
          )}
          {!unsaved.length && published.length > 0 && (
            <Button onClick={() => setOpen("unpublish")}>Unpublish the class</Button>
          )}
        </div>
      )}

      <form noValidate onSubmit={submit} className="mt-6 max-w-200">
        <table className="w-full table-fixed text-left">
          <caption className="sr-only">
            Grades of {jobName(job)}, {school_year}, term {term}
          </caption>
          <thead>
            <tr className="border-b-2 border-ink-soft align-bottom">
              <th scope="col" className="py-2 pr-2">
                Student
              </th>
              {boxes.map(({ name, label, max }) => (
                <th key={name} scope="col" className="w-17 py-2 pr-2 text-center sm:w-28">
                  {label} <span className="block text-sm font-normal text-ink-soft">of {max}</span>
                </th>
              ))}
              <th scope="col" className="w-14 py-2 text-right sm:w-24">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <Row
                key={row.student_id}
                row={row}
                editable={editable}
                errors={{ ...errors, ...wrong }}
                onType={type}
                onUndo={undo}
              />
            ))}
          </tbody>
        </table>

        {/* Always in the page, so a screen reader hears that a save failed. */}
        <div className={unsaved.length ? "sticky bottom-0 -mx-5 border-t border-ink-soft bg-white px-5 pb-4" : ""}>
          <Problem>{unsaved.length > 0 && message}</Problem>
          {unsaved.length > 0 && (
            <div className="mt-4 flex items-center justify-between gap-4">
              <p>
                <strong>{plural(unsaved.length, "grade")} not saved.</strong>
                {livePublished > 0 && ` ${livePublished} already published: students see the change at once.`}
              </p>
              <Button type="submit" look="main" busy={saving}>
                Save
              </Button>
            </div>
          )}
        </div>
      </form>

      {open && (
        <PublishDialog
          publish={open === "publish"}
          rows={rows}
          job={job}
          change={change}
          onDone={done}
          onClose={() => {
            close();
            // Maybe it was refused because another tab changed something.
            table.reload();
          }}
        />
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}

// Knows which class, subject and term is open, from the web address.
function Chooser({ jobs }) {
  const params = useSearchParams();
  const wanted = `${params.get("class_id")}/${params.get("subject_id")}`;
  const job = jobs.find((row) => jobKey(row) === wanted) ?? jobs[0];
  const asked = params.get("term") ? `&school_year=${params.get("school_year")}&term=${params.get("term")}` : "";
  const path = `class-grades?class_id=${job.class_id}&subject_id=${job.subject_id}${asked}`;
  const table = useLoad(path);

  // Kept with its table, so numbers typed for one subject can never land in another.
  const [typed, setTyped] = useState({ path, rows: {} });
  const typedHere = typed.path === path ? typed.rows : {};
  const forget = () => setTyped({ path, rows: {} });
  const hasUnsaved = table.data
    ? table.data.rows.some((row) => withTyped(row, typedHere[row.student_id]).unsaved)
    : Object.keys(typedHere).length > 0;
  const mayLeave = useLeaveWarning(hasUnsaved, forget);

  function go(changes) {
    if (!mayLeave()) return;
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(changes)) next.set(name, value);
    window.history.replaceState(null, "", `?${next}`);
  }

  const { data } = table;
  return (
    <>
      <div className="mt-6 grid max-w-200 gap-4 sm:grid-cols-2">
        <Field
          as="select"
          label="Class and subject"
          name="job"
          value={jobKey(job)}
          onChange={(event) => {
            const [class_id, subject_id] = event.target.value.split("/");
            go({ class_id, subject_id });
          }}
        >
          <JobOptions jobs={jobs} />
        </Field>
        {data && (
          <Field
            as="select"
            label="Term"
            name="term"
            value={`${data.school_year} ${data.term}`}
            onChange={(event) => {
              const [school_year, term] = event.target.value.split(" ");
              go({ school_year, term });
            }}
          >
            {termsUpTo(data.now).map(({ school_year, term }, index) => (
              <option key={`${school_year} ${term}`} value={`${school_year} ${term}`}>
                {school_year}, term {term}
                {index === 0 && " (now)"}
              </option>
            ))}
          </Field>
        )}
      </div>
      <div className="mt-8">
        {!data && <Waiting from={table} />}
        {data && (
          <GradeTable
            key={path}
            table={table}
            job={job}
            typedHere={typedHere}
            setTyped={(rows) => setTyped({ path, rows })}
          />
        )}
      </div>
    </>
  );
}

export default function ClassGrades({ title }) {
  const teaching = useLoad("teaching");
  const { jobs } = teaching.data ?? {};

  return (
    <>
      <Title>{title}</Title>
      {!jobs && <Waiting from={teaching} />}
      {jobs?.length === 0 && (
        <div className="mt-8">
          <Empty>You have no classes yet. The school office adds them for you.</Empty>
        </div>
      )}
      {jobs?.length > 0 && <Chooser jobs={jobs} />}
    </>
  );
}
