"use client";

import { useState } from "react";
import { useSave } from "@/lib/admin/api";
import { fullDate, lagosTime } from "@/lib/dates";
import { visitStatuses } from "@/lib/forms/admin";
import Button from "./Button";
import { EmailLink, PhoneLink } from "./contact";
import { ConfirmDialog } from "./Dialog";
import List, { Tabs, useList } from "./List";
import Notice from "./Notice";
import Problem from "./Problem";
import Table from "./Table";
import Title from "./Title";

const names = { new: "New", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };

// A button saves it, because moving through the choices by keyboard would save each one.
function StatusForm({ visit, onSaved }) {
  const { save, saving, message } = useSave();

  async function submit(event) {
    event.preventDefault();
    const { status } = Object.fromEntries(new FormData(event.currentTarget));
    if (await save("patch", `visits/${visit.id}`, { status })) onSaved(status);
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-wrap gap-2">
        <select
          name="status"
          key={visit.status}
          defaultValue={visit.status}
          aria-label={`Status of the visit by ${visit.name}`}
          className="rounded-control border border-ink-soft bg-white px-3 py-2 outline-brand"
        >
          {visitStatuses.map((status) => (
            <option key={status} value={status}>
              {names[status]}
            </option>
          ))}
        </select>
        <Button type="submit" busy={saving} aria-label={`Save the status of the visit by ${visit.name}`}>
          Save
        </Button>
      </div>
      <Problem>{message}</Problem>
    </form>
  );
}

export default function Visits({ title }) {
  const list = useList("visits");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(null);

  function done(text) {
    setNotice(text);
    list.reload();
  }

  const columns = [
    {
      label: "Parent",
      width: "@4xl:min-w-60",
      cell: ({ name, phone, email }) => (
        <>
          <p className="font-semibold">{name}</p>
          <p className="mt-1">
            <PhoneLink phone={phone} />
          </p>
          <p className="mt-1">
            <EmailLink email={email} />
          </p>
        </>
      ),
    },
    { label: "Visit date", width: "@4xl:min-w-32", cell: (visit) => fullDate.format(new Date(visit.visit_date)) },
    { label: "Class", cell: (visit) => visit.class_of_interest },
    { label: "Note", cell: (visit) => <p className="whitespace-pre-line">{visit.note || "None"}</p> },
    { label: "Sent", width: "@4xl:min-w-32", cell: (visit) => lagosTime.format(new Date(visit.created_at)) },
    {
      label: "Status",
      cell: (visit) => (
        <StatusForm
          visit={visit}
          onSaved={(status) => done(`Saved. The visit by ${visit.name} is now: ${names[status]}.`)}
        />
      ),
    },
    {
      label: "Delete",
      cell: (visit) => (
        <Button look="danger" aria-label={`Delete the visit by ${visit.name}`} onClick={() => setDeleting(visit)}>
          Delete
        </Button>
      ),
    },
  ];

  return (
    <>
      <Title>{title}</Title>
      <Tabs
        label="Filter by status"
        name="status"
        choices={[["all", "All"], ...Object.entries(names)]}
        params={list.params}
      />
      <List list={list} empty="There are no visit requests here.">
        <Table caption={title} columns={columns} rows={list.data?.rows} />
      </List>

      {deleting && (
        <ConfirmDialog
          title={`Delete the visit request by ${deleting.name}?`}
          button="Yes, delete"
          change={["delete", `visits/${deleting.id}`]}
          onClose={() => setDeleting(null)}
          onDone={() => {
            setDeleting(null);
            done("Deleted.");
          }}
        >
          This cannot be undone. To keep a record, set the status to Cancelled instead.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
