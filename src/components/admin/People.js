"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { lagosTime } from "@/lib/dates";
import Button, { buttonStyle } from "./Button";
import { ConfirmDialog } from "./Dialog";
import List, { Tabs, useList } from "./List";
import Notice from "./Notice";
import PersonForm, { roleNames } from "./PersonForm";
import Table from "./Table";
import Title from "./Title";

const empty = {
  waiting: "Nobody is waiting for approval.",
  student: "There are no students yet.",
  teacher: "There are no teachers yet.",
  admin: "There are no admins yet.",
};

const nameOf = (person) => person.full_name || "No name";

export default function People({ title }) {
  const list = useList("people");
  const [notice, setNotice] = useState("");
  // { action, person }, where action is "edit", "remove" or "delete".
  const [open, setOpen] = useState(null);

  const tab = list.params.get("tab") ?? "waiting";
  const search = list.params.get("search") ?? "";
  const classes = list.data?.classes ?? [];

  const close = () => setOpen(null);
  function done(text) {
    close();
    setNotice(text);
    list.reload();
    // The button that was used may be gone, so keep the keyboard on the page.
    document.getElementById("main").focus({ preventScroll: true });
  }

  function saved({ emailed }, { full_name, role }) {
    if (open.person.role) return done(`Saved. ${full_name} is up to date.`);
    const approved = `${full_name} is approved as: ${roleNames[role]}.`;
    done(
      emailed
        ? `${approved} We have sent them an email.`
        : `${approved} But the email could not be sent, so please tell them yourself.`,
    );
  }

  const button = (action, text, person, look) => (
    <Button look={look} aria-label={`${text}: ${nameOf(person)}`} onClick={() => setOpen({ action, person })}>
      {text}
    </Button>
  );

  const columns = [
    {
      label: "Name",
      cell: (person) => (
        <span className="font-semibold">
          {nameOf(person)}
          {person.id === list.data.me && " (you)"}
        </span>
      ),
    },
    { label: "Email", cell: (person) => person.email },
    tab === "student" && {
      label: "Class",
      cell: (person) => classes.find(({ id }) => id === person.class_id)?.name,
    },
    { label: "Signed up", cell: (person) => lagosTime.format(new Date(person.created_at)) },
    {
      label: "Actions",
      cell: (person) => (
        <div className="flex flex-wrap gap-2">
          {person.role ? (
            <>
              {button("edit", "Edit", person)}
              {person.id !== list.data.me && button("remove", "Remove access", person, "danger")}
            </>
          ) : (
            <>
              {button("edit", "Approve", person, "main")}
              {button("delete", "Delete", person, "danger")}
            </>
          )}
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">Only people who have confirmed their email are shown.</p>

      <Form action="/admin/people" role="search" className="mt-6 flex flex-wrap items-end gap-3">
        <input type="hidden" name="tab" value={tab} />
        <div className="w-full sm:w-80">
          <label htmlFor="search" className="block font-semibold">
            Search by name or email
          </label>
          <input
            key={search}
            id="search"
            name="search"
            type="search"
            maxLength={100}
            defaultValue={search}
            className="mt-2 block w-full rounded-control border border-ink-soft px-3 py-2 outline-brand"
          />
        </div>
        <Button type="submit" look="main">
          Search
        </Button>
        {search && (
          <Link href={`/admin/people?tab=${tab}`} className={buttonStyle("plain")}>
            Clear search
          </Link>
        )}
      </Form>

      <Tabs
        label="Groups of people"
        name="tab"
        choices={[["waiting", "Waiting"], ["student", "Students"], ["teacher", "Teachers"], ["admin", "Admins"]]}
        params={list.params}
      />
      <List list={list} empty={search ? `Nobody here matches "${search}". Try another tab.` : empty[tab]}>
        <Table caption={title} columns={columns} rows={list.data?.rows} />
      </List>

      {open?.action === "edit" && (
        <PersonForm
          person={open.person}
          isMe={open.person.id === list.data?.me}
          classes={classes}
          onSaved={saved}
          onClose={close}
        />
      )}
      {open?.action === "remove" && (
        <ConfirmDialog
          title={`Remove access for ${nameOf(open.person)}?`}
          button="Yes, remove access"
          change={["patch", `people/${open.person.id}`, { role: null, was: open.person.role }]}
          onClose={close}
          onDone={() => done(`${nameOf(open.person)} has no access now, and is back in Waiting.`)}
        >
          They go back to waiting and see nothing until an admin approves them again.
        </ConfirmDialog>
      )}
      {open?.action === "delete" && (
        <ConfirmDialog
          title={`Delete the account of ${nameOf(open.person)}?`}
          button="Yes, delete account"
          change={["delete", `people/${open.person.id}`]}
          onClose={close}
          onDone={() => done(`The account of ${nameOf(open.person)} is deleted.`)}
        >
          <p className="font-semibold">{open.person.email}</p>
          <p className="mt-3">Only do this for a fake sign-up. It cannot be undone.</p>
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
