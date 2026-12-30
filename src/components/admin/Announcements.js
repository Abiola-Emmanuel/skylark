"use client";

import Field from "@/components/Field";
import { useLoad, useSave } from "@/lib/admin/api";
import { lagosTime } from "@/lib/dates";
import { checkAnnouncement } from "@/lib/forms/admin";
import Button from "./Button";
import { ConfirmDialog, FormDialog } from "./Dialog";
import List, { useList, Waiting } from "./List";
import Notice, { useDone } from "./Notice";
import Problem from "./Problem";
import Table from "./Table";
import Title from "./Title";

export function HideButton({ announcement: { id, title, hidden }, onSaved }) {
  const { save, saving, message } = useSave();
  const text = hidden ? "Show" : "Hide";

  async function change() {
    if (await save("patch", `announcements/${id}`, { hidden: !hidden }))
      onSaved(hidden ? `"${title}" is now shown.` : `"${title}" is now hidden.`);
  }

  return (
    <>
      <Button busy={saving} aria-label={`${text}: ${title}`} onClick={change}>
        {text}
      </Button>
      <Problem>{message}</Problem>
    </>
  );
}

// The form's fields. children are the options for who it is for.
export function AnnouncementFields({ announcement, errors, children }) {
  return (
    <>
      <Field
        label="Title"
        name="title"
        defaultValue={announcement?.title}
        required
        autoComplete="off"
        error={errors.title}
      />
      <Field
        as="textarea"
        label="Text"
        name="body"
        rows={6}
        defaultValue={announcement?.body}
        required
        error={errors.body}
      />
      <Field
        as="select"
        label="Who is it for?"
        name="class_id"
        defaultValue={announcement?.class_id ?? ""}
        error={errors.class_id}
      >
        {children}
      </Field>
    </>
  );
}

export default function Announcements({ title }) {
  const choices = useLoad("choices");
  const list = useList("announcements");
  // open is { action, announcement }, where action is "add", "edit" or "delete".
  const { open, setOpen, close, done, notice, setNotice } = useDone(list.reload);
  const { action, announcement } = open ?? {};

  const columns = [
    {
      label: "Text",
      width: "@4xl:w-1/2",
      cell: (row) => (
        <>
          <p className="font-semibold">
            {row.title}
            {row.hidden && (
              <span className="ml-3 rounded-control border border-ink-soft px-2 py-0.5 text-sm font-normal">
                Hidden
              </span>
            )}
          </p>
          <p className="mt-1 whitespace-pre-line">{row.body}</p>
        </>
      ),
    },
    { label: "For", cell: (row) => row.class?.name ?? "Everyone" },
    {
      label: "Posted",
      cell: (row) => (
        <>
          {lagosTime.format(new Date(row.created_at))}
          <span className="block text-ink-soft">{row.author?.full_name}</span>
        </>
      ),
    },
    {
      label: "Actions",
      cell: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button aria-label={`Edit: ${row.title}`} onClick={() => setOpen({ action: "edit", announcement: row })}>
            Edit
          </Button>
          <HideButton announcement={row} onSaved={done} />
          <Button
            look="danger"
            aria-label={`Delete: ${row.title}`}
            onClick={() => setOpen({ action: "delete", announcement: row })}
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
      <p className="mt-3 text-ink-soft">Students and teachers see these in the portal, newest first.</p>
      {!choices.data && <Waiting from={choices} />}
      {choices.data && (
        <>
          <div className="mt-6">
            <Button look="main" onClick={() => setOpen({ action: "add" })}>
              Write an announcement
            </Button>
          </div>
          <List list={list} empty="There are no announcements yet.">
            <Table caption={title} columns={columns} rows={list.data?.rows} />
          </List>
        </>
      )}

      {(action === "add" || action === "edit") && (
        <FormDialog
          title={announcement ? "Edit announcement" : "Write an announcement"}
          button={announcement ? "Save" : "Post"}
          send={announcement ? ["patch", `announcements/${announcement.id}`] : ["post", "announcements"]}
          check={checkAnnouncement}
          onClose={close}
          onDone={(values) => done(announcement ? "Saved." : `"${values.title}" is posted.`)}
        >
          {(errors) => (
            <AnnouncementFields announcement={announcement} errors={errors}>
              <option value="">Everyone</option>
              {choices.data.classes.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </AnnouncementFields>
          )}
        </FormDialog>
      )}
      {action === "delete" && (
        <ConfirmDialog
          title={`Delete "${announcement.title}"?`}
          button="Yes, delete"
          change={["delete", `announcements/${announcement.id}`]}
          onClose={close}
          onDone={() => done("Deleted.")}
        >
          This cannot be undone. To keep it but stop showing it, hide it instead.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
