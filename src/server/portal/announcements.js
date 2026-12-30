import "server-only";
import { checkHidden } from "@/lib/forms/admin";
import { checkClassAnnouncement, checkList } from "@/lib/forms/portal";
import { changeOne, checked, readPage, rowId } from "@/server/admin/rows";

// The rules leave out what is hidden, or meant for someone else.
export const selectAnnouncements = (supabase) =>
  supabase
    .from("announcements")
    .select("id, created_at, title, body, class_id, hidden, author_id, class:classes(name)", { count: "exact" })
    .order("id", { ascending: false });

export async function listAnnouncements({ me, supabase, input }) {
  const { page } = checked(checkList(input));
  const { rows, total } = await readPage(selectAnnouncements(supabase), page);
  return {
    total,
    // Teachers may change only what they wrote themselves, for a class.
    rows: rows.map(({ author_id, ...row }) => ({ ...row, mine: author_id === me.id && row.class_id !== null })),
  };
}

const notMine = { 42501: "You can only post to a class you teach now." };

export const addAnnouncement = async ({ supabase, input }) =>
  changeOne(supabase.from("announcements").insert(checked(checkClassAnnouncement(input))), notMine);

// Either hides or shows it, or saves new words.
export const changeAnnouncement = async ({ supabase, id, input }) =>
  changeOne(
    supabase
      .from("announcements")
      .update(checked("hidden" in input ? checkHidden(input) : checkClassAnnouncement(input)))
      .eq("id", rowId(id)),
    notMine,
  );

// The same as for admins: the rules let teachers delete only their own.
export { deleteAnnouncement } from "@/server/admin/announcements";
