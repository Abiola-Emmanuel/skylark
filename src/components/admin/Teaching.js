"use client";

import Field from "@/components/Field";
import { useLoad } from "@/lib/admin/api";
import { checkTeacher, checkTeaching } from "@/lib/forms/admin";
import Button from "./Button";
import { ConfirmDialog, FormDialog } from "./Dialog";
import List, { ClassTabs, useList, Waiting } from "./List";
import Notice, { useDone } from "./Notice";
import Table from "./Table";
import Title from "./Title";

function TeacherField({ teachers, defaultValue, error }) {
  return (
    <Field
      as="select"
      label="Teacher"
      name="teacher_id"
      defaultValue={defaultValue}
      required
      hint={teachers.length ? undefined : "There are no teachers yet. Approve one in People first."}
      error={error}
    >
      <option value="">Choose a teacher</option>
      {teachers.map(({ id, full_name, email }) => (
        <option key={id} value={id}>
          {full_name || "No name"} ({email})
        </option>
      ))}
    </Field>
  );
}

export default function Teaching({ title }) {
  const choices = useLoad("choices");
  const list = useList("teaching");
  // open is { action, job }, where action is "add", "edit" or "delete".
  const { open, setOpen, close, done, notice, setNotice } = useDone(list.reload);
  const { action, job } = open ?? {};

  const { classes = [], subjects, teachers } = choices.data ?? {};
  const current = classes.find(({ id }) => String(id) === list.params.get("class_id")) ?? classes[0];
  const teacherName = (id) => teachers.find((teacher) => teacher.id === id)?.full_name || "the new teacher";

  const columns = [
    { label: "Subject", cell: ({ subject }) => <span className="font-semibold">{subject.name}</span> },
    {
      label: "Teacher",
      cell: ({ teacher }) => (
        <>
          {teacher.full_name || "No name"}
          {teacher.role !== "teacher" && (
            <p className="mt-1 font-medium text-alert">Not a teacher now. Choose someone else.</p>
          )}
        </>
      ),
    },
    {
      label: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button
            aria-label={`Change the teacher of ${row.subject.name}`}
            onClick={() => setOpen({ action: "edit", job: row })}
          >
            Change teacher
          </Button>
          <Button
            look="danger"
            aria-label={`Remove ${row.subject.name} from ${current.name}`}
            onClick={() => setOpen({ action: "delete", job: row })}
          >
            Remove
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">The subjects each class takes, and who teaches them.</p>
      {!current && <Waiting from={choices} />}
      {current && (
        <>
          <ClassTabs classes={classes} params={list.params} />
          <div className="mt-6">
            <Button look="main" onClick={() => setOpen({ action: "add" })}>
              Add a subject to {current.name}
            </Button>
          </div>
          <List list={list} empty={`${current.name} has no subjects yet.`}>
            <Table caption={`${title}, ${current.name}`} columns={columns} rows={list.data?.rows} />
          </List>
        </>
      )}

      {action === "add" && (
        <FormDialog
          title={`Add a subject to ${current.name}`}
          button="Add"
          send={["post", "teaching"]}
          check={checkTeaching}
          onClose={close}
          onDone={({ teacher_id }) => done(`Saved. ${current.name} has a new subject with ${teacherName(teacher_id)}.`)}
        >
          {(errors) => (
            <>
              <input type="hidden" name="class_id" value={current.id} />
              <Field as="select" label="Subject" name="subject_id" required error={errors.subject_id}>
                <option value="">Choose a subject</option>
                {subjects.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Field>
              <TeacherField teachers={teachers} error={errors.teacher_id} />
            </>
          )}
        </FormDialog>
      )}
      {action === "edit" && (
        <FormDialog
          title={`Who teaches ${job.subject.name} in ${current.name}?`}
          send={["patch", `teaching/${job.id}`]}
          check={checkTeacher}
          onClose={close}
          onDone={({ teacher_id }) =>
            done(`Saved. ${teacherName(teacher_id)} now teaches ${job.subject.name} in ${current.name}.`)
          }
        >
          {(errors) => (
            <>
              <p>
                The new teacher gets the grades, notes and lessons of this subject in {current.name}. The
                old teacher can no longer open them.
              </p>
              <TeacherField teachers={teachers} defaultValue={job.teacher_id} error={errors.teacher_id} />
            </>
          )}
        </FormDialog>
      )}
      {action === "delete" && (
        <ConfirmDialog
          title={`Remove ${job.subject.name} from ${current.name}?`}
          button="Yes, remove"
          change={["delete", `teaching/${job.id}`]}
          onClose={close}
          onDone={() => done(`${current.name} no longer takes ${job.subject.name}.`)}
        >
          The teacher can no longer open its grades and notes. Nothing is deleted: grades and notes stay.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
