"use client";

import Field from "@/components/Field";
import { checkSubject } from "@/lib/forms/admin";
import Button from "./Button";
import { ConfirmDialog, FormDialog } from "./Dialog";
import List, { useList } from "./List";
import Notice, { useDone } from "./Notice";
import Table from "./Table";
import Title from "./Title";

export default function Subjects({ title }) {
  const list = useList("subjects");
  // open is { action, subject }, where action is "add", "edit" or "delete".
  const { open, setOpen, close, done, notice, setNotice } = useDone(list.reload);
  const { action, subject } = open ?? {};

  const columns = [
    { label: "Name", width: "@4xl:w-full", cell: ({ name }) => <span className="font-semibold">{name}</span> },
    {
      label: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 @4xl:flex-nowrap">
          <Button aria-label={`Rename ${row.name}`} onClick={() => setOpen({ action: "edit", subject: row })}>
            Rename
          </Button>
          <Button
            look="danger"
            aria-label={`Delete ${row.name}`}
            onClick={() => setOpen({ action: "delete", subject: row })}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        Every subject the school teaches. Say which class takes it, and with which teacher, in Teaching.
      </p>
      <div className="mt-6">
        <Button look="main" onClick={() => setOpen({ action: "add" })}>
          Add a subject
        </Button>
      </div>
      <List list={list} empty="There are no subjects yet.">
        <Table caption={title} columns={columns} rows={list.data?.rows} />
      </List>

      {(action === "add" || action === "edit") && (
        <FormDialog
          title={subject ? `Rename ${subject.name}` : "Add a subject"}
          send={subject ? ["patch", `subjects/${subject.id}`] : ["post", "subjects"]}
          check={checkSubject}
          onClose={close}
          onDone={({ name }) => done(subject ? `Saved. The subject is now called ${name}.` : `${name} is added.`)}
        >
          {(errors) => (
            <Field label="Name" name="name" defaultValue={subject?.name} required autoComplete="off" error={errors.name} />
          )}
        </FormDialog>
      )}
      {action === "delete" && (
        <ConfirmDialog
          title={`Delete ${subject.name}?`}
          button="Yes, delete"
          change={["delete", `subjects/${subject.id}`]}
          onClose={close}
          onDone={() => done(`${subject.name} is deleted.`)}
        >
          Only a subject that no class takes, and that has no grades or notes, can be deleted.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
