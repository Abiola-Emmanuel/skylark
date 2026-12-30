import "server-only";
import { checkAnnouncement, checkAnnouncementList, checkHidden } from "@/lib/forms/admin";
import { changeOne, checked, readPage, rowId } from "./rows";

export async function listAnnouncements({ supabase, input }) {
  const { page } = checked(checkAnnouncementList(input));
  return readPage(
    supabase
      .from("announcements")
      .select("id, created_at, title, body, class_id, hidden, class:classes(name), author:profiles(full_name)", {
        count: "exact",
      })
      .order("id", { ascending: false }),
    page,
  );
}

const noClass = { 23503: "This class is no longer here. Reload the page." };

// The database writes down who posted it.
export const addAnnouncement = async ({ supabase, input }) =>
  changeOne(supabase.from("announcements").insert(checked(checkAnnouncement(input))), noClass);

// Either hides or shows it, or saves new words. Never both, so one admin's edit is not undone by another's.
export const changeAnnouncement = async ({ supabase, id, input }) =>
  changeOne(
    supabase
      .from("announcements")
      .update(checked("hidden" in input ? checkHidden(input) : checkAnnouncement(input)))
      .eq("id", rowId(id)),
    noClass,
  );

export const deleteAnnouncement = async ({ supabase, id }) =>
  changeOne(supabase.from("announcements").delete().eq("id", rowId(id)));
