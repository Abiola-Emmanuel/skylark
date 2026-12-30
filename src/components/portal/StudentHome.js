"use client";

import { Waiting } from "@/components/admin/List";
import { useLoad } from "@/lib/admin/api";
import { AnnouncementCard } from "./Announcements";
import Greeting from "./Greeting";
import { NoteCard } from "./Notes";
import Section, { Empty } from "./Section";
import Today from "./Today";

export default function StudentHome(greeting) {
  const home = useLoad("home");
  const { data } = home;

  return (
    <>
      <Greeting {...greeting} />
      {!data && <Waiting from={home} />}
      {data && (
        <div className="mt-10 grid gap-x-10 gap-y-12 xl:grid-cols-3">
          <Today lessons={data.lessons} />
          <Section title="Announcements" href="/portal/announcements" more="All announcements">
            {!data.announcements.length && <Empty>There are no announcements yet.</Empty>}
            <ul className="grid gap-3">
              {data.announcements.map((row) => (
                <AnnouncementCard key={row.id} announcement={row} />
              ))}
            </ul>
          </Section>
          <Section title="New notes" href="/portal/notes" more="All notes">
            {!data.notes.length && <Empty>Your teachers have not added any notes yet.</Empty>}
            <ul className="grid gap-3">
              {data.notes.map((row) => (
                <NoteCard key={row.id} note={row} />
              ))}
            </ul>
          </Section>
        </div>
      )}
    </>
  );
}
