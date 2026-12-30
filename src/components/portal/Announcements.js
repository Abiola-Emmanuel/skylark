"use client";

import { AnnouncementFields, HideButton } from "@/components/admin/Announcements";
import Button from "@/components/admin/Button";
import { ConfirmDialog, FormDialog } from "@/components/admin/Dialog";
import List, { useList, Waiting } from "@/components/admin/List";
import Notice, { useDone } from "@/components/admin/Notice";
import Title from "@/components/admin/Title";
import { useLoad } from "@/lib/admin/api";
import { lagosTime } from "@/lib/dates";
import { checkClassAnnouncement } from "@/lib/forms/portal";
import { classesOf } from "./jobs";

// children are the buttons, for the teacher who wrote it.
export function AnnouncementCard({ announcement: { title, body, hidden, created_at, ...row }, children }) {
  return (
    <li className="rounded-panel border border-rule p-5 wrap-anywhere">
      <h3 className="font-heading text-subtitle">
        {title}
        {hidden && (
          <span className="ml-3 rounded-control border border-ink-soft px-2 py-0.5 font-sans text-sm font-normal">
            Hidden
          </span>
        )}
      </h3>
      <p className="mt-1 text-sm text-ink-soft">
        For {row.class?.name ?? "everyone"}, {lagosTime.format(new Date(created_at))}
      </p>
      <p className="mt-3 whitespace-pre-line">{body}</p>
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </li>
  );
}

function Actions({ announcement, setOpen, done }) {
  return (
    <>
      <Button aria-label={`Edit: ${announcement.title}`} onClick={() => setOpen({ action: "edit", announcement })}>
        Edit
      </Button>
      <HideButton announcement={announcement} onSaved={done} />
      <Button
        look="danger"
        aria-label={`Delete: ${announcement.title}`}
        onClick={() => setOpen({ action: "delete", announcement })}
      >
        Delete
      </Button>
    </>
  );
}

// The button and dialogs of a teacher.
function Writing({ list, children }) {
  const teaching = useLoad("teaching");
  // open is { action, announcement }, where action is "add", "edit" or "delete".
  const { open, setOpen, close, done, notice, setNotice } = useDone(list.reload);
  const { action, announcement } = open ?? {};

  if (!teaching.data) return <Waiting from={teaching} />;
  const classes = classesOf(teaching.data.jobs);

  return (
    <>
      {classes.length > 0 && (
        <div className="mt-6">
          <Button look="main" onClick={() => setOpen({ action: "add" })}>
            Write an announcement
          </Button>
        </div>
      )}
      {children((row) => row.mine && <Actions announcement={row} setOpen={setOpen} done={done} />)}

      {(action === "add" || action === "edit") && (
        <FormDialog
          title={announcement ? "Edit announcement" : "Write an announcement"}
          button={announcement ? "Save" : "Post"}
          send={announcement ? ["patch", `announcements/${announcement.id}`] : ["post", "announcements"]}
          check={checkClassAnnouncement}
          onClose={close}
          onDone={(values) => done(announcement ? "Saved." : `"${values.title}" is posted.`)}
        >
          {(errors) => (
            <AnnouncementFields announcement={announcement} errors={errors}>
              <option value="">Choose a class</option>
              {classes.map(({ id, name }) => (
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

export default function Announcements({ title, isTeacher }) {
  const list = useList("announcements");
  const show = (buttons) => (
    <List list={list} empty="There are no announcements yet.">
      <ul className="grid max-w-180 gap-4">
        {list.data?.rows.map((row) => (
          <AnnouncementCard key={row.id} announcement={row}>
            {buttons?.(row)}
          </AnnouncementCard>
        ))}
      </ul>
    </List>
  );

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        {isTeacher
          ? "From the school and for your classes, newest first. You can change the ones you wrote."
          : "From the school and your teachers, newest first."}
      </p>
      {isTeacher ? <Writing list={list}>{show}</Writing> : show()}
    </>
  );
}
