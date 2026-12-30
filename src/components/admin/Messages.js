"use client";

import { useState } from "react";
import { useSave } from "@/lib/admin/api";
import { lagosTime } from "@/lib/dates";
import Button, { buttonStyle } from "./Button";
import { EmailLink, mailto } from "./contact";
import { ConfirmDialog } from "./Dialog";
import List, { Tabs, useList } from "./List";
import Notice from "./Notice";
import Problem from "./Problem";
import Title from "./Title";

function Message({ message, onSaved, onDelete }) {
  const { save, saving, message: problem } = useSave();
  const { id, name, email, handled } = message;

  async function mark() {
    if (await save("patch", `messages/${id}`, { handled: !handled }))
      onSaved(`Saved. The message from ${name} is now marked as ${handled ? "unread" : "handled"}.`);
  }

  return (
    <li className="border-b border-rule">
      <details>
        <summary className="cursor-pointer py-4 outline-brand hover:text-brand">
          <span className={`wrap-anywhere ${handled ? "" : "font-bold"}`}>{name}</span>
          <span className="ml-3 rounded-control border border-ink-soft px-2 py-0.5 text-sm">
            {handled ? "Handled" : "Unread"}
          </span>
          <span className="ml-3 text-sm whitespace-nowrap text-ink-soft">
            {lagosTime.format(new Date(message.created_at))}
          </span>
          <span className="mt-1 block truncate text-ink-soft">{message.message}</span>
        </summary>
        <div className="mb-6 rounded-panel bg-tint p-5 wrap-anywhere sm:p-6">
          <p>
            From {name}, <EmailLink email={email} />
          </p>
          <p className="mt-4 max-w-170 whitespace-pre-line">{message.message}</p>
          <Problem>{problem}</Problem>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={mailto(email, "Your message to Skylark College")} className={buttonStyle("main")}>
              Reply by email
            </a>
            <Button busy={saving} onClick={mark}>
              {handled ? "Mark as unread" : "Mark as handled"}
            </Button>
            <Button look="danger" onClick={onDelete}>
              Delete
            </Button>
          </div>
        </div>
      </details>
    </li>
  );
}

export default function Messages({ title }) {
  const list = useList("messages");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(null);

  function done(text) {
    setNotice(text);
    list.reload();
  }

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        Choose a message to open it. It stays unread until you mark it as handled.
      </p>
      <Tabs
        label="Filter messages"
        name="show"
        choices={[["all", "All"], ["unread", "Unread"], ["handled", "Handled"]]}
        params={list.params}
      />
      <List list={list} empty="There are no messages here.">
        <ul>
          {list.data?.rows.map((message) => (
            <Message
              key={message.id}
              message={message}
              onSaved={done}
              onDelete={() => setDeleting(message)}
            />
          ))}
        </ul>
      </List>

      {deleting && (
        <ConfirmDialog
          title={`Delete the message from ${deleting.name}?`}
          button="Yes, delete"
          change={["delete", `messages/${deleting.id}`]}
          onClose={() => setDeleting(null)}
          onDone={() => {
            setDeleting(null);
            done("Deleted.");
          }}
        >
          This cannot be undone.
        </ConfirmDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
