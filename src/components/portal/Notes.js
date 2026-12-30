"use client";

import Link from "next/link";
import Button from "@/components/admin/Button";
import { ConfirmDialog, FormDialog } from "@/components/admin/Dialog";
import List, { useList, Waiting } from "@/components/admin/List";
import Notice, { useDone } from "@/components/admin/Notice";
import Problem from "@/components/admin/Problem";
import Title from "@/components/admin/Title";
import Field from "@/components/Field";
import { useLoad, useSave } from "@/lib/admin/api";
import { lagosTime } from "@/lib/dates";
import { checkTitle } from "@/lib/forms/portal";
import { linkStyle } from "./Section";
import UploadNote from "./UploadNote";

// Asks for a link that lives one minute, and goes there at once.
function OpenButton({ note }) {
  const { save, saving, message } = useSave();

  async function open() {
    const answer = await save("get", `notes/${note.id}/file`);
    if (answer) window.location.assign(answer.url);
  }

  return (
    <>
      <Button look="main" busy={saving} busyText="Opening..." aria-label={`Open: ${note.title}`} onClick={open}>
        Open
      </Button>
      <Problem>{message}</Problem>
    </>
  );
}

// children are more buttons, for the teacher.
export function NoteCard({ note, children }) {
  return (
    <li className="rounded-panel border border-rule p-5 wrap-anywhere">
      <h3 className="text-lg font-semibold">{note.title}</h3>
      <p className="mt-1 text-ink-soft">
        {note.class.name} {note.subject?.name}, {lagosTime.format(new Date(note.created_at))}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <OpenButton note={note} />
        {children}
      </div>
    </li>
  );
}

// The button and dialogs of a teacher.
function Changing({ list, children }) {
  const teaching = useLoad("teaching");
  // open is { action, note }, where action is "add", "rename" or "delete".
  const { open, setOpen, close, done, notice, setNotice } = useDone(list.reload);
  const { action, note } = open ?? {};

  if (!teaching.data) return <Waiting from={teaching} />;
  const { jobs } = teaching.data;

  return (
    <>
      {jobs.length > 0 && (
        <div className="mt-6">
          <Button look="main" onClick={() => setOpen({ action: "add" })}>
            Add a note
          </Button>
        </div>
      )}
      {children((row) => (
        <>
          <Button aria-label={`Rename: ${row.title}`} onClick={() => setOpen({ action: "rename", note: row })}>
            Rename
          </Button>
          <Button
            look="danger"
            aria-label={`Delete: ${row.title}`}
            onClick={() => setOpen({ action: "delete", note: row })}
          >
            Delete
          </Button>
        </>
      ))}

      {action === "add" && (
        <UploadNote jobs={jobs} onClose={close} onDone={(title) => done(`"${title}" is added.`)} />
      )}
      {action === "rename" && (
        <FormDialog
          title="Rename the note"
          send={["patch", `notes/${note.id}`]}
          check={checkTitle}
          onClose={close}
          onDone={({ title }) => done(`Saved as "${title}".`)}
        >
          {(errors) => (
            <Field label="Title" name="title" defaultValue={note.title} required autoComplete="off" error={errors.title} />
          )}
        </FormDialog>
      )}
      {action === "delete" && (
        <ConfirmDialog
          title={`Delete "${note.title}"?`}
          button="Yes, delete"
          change={["delete", `notes/${note.id}`]}
          onClose={close}
          onDone={() => done("Deleted.")}
        >
          The file is deleted too, and {note.class.name} can no longer open it. This cannot be undone.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}

export default function Notes({ title, isTeacher }) {
  const list = useList("notes");
  const oneSubject = list.params.has("subject_id");
  const show = (buttons) => (
    <List list={list} empty={isTeacher ? "You have not added any notes yet." : "There are no notes here yet."}>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.data?.rows.map((row) => (
          <NoteCard key={row.id} note={row}>
            {buttons?.(row)}
          </NoteCard>
        ))}
      </ul>
    </List>
  );

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        {isTeacher ? "Files for the classes you teach, newest first." : "Files from your teachers, newest first."}
      </p>
      {oneSubject && (
        <p className="mt-3">
          You see one subject only.{" "}
          <Link href="/portal/notes" className={linkStyle}>
            Show all notes
          </Link>
        </p>
      )}
      {isTeacher ? <Changing list={list}>{show}</Changing> : show()}
    </>
  );
}
