import "server-only";
import { checkHandled, checkMessageList } from "@/lib/forms/admin";
import { changeOne, checked, readPage, rowId } from "./rows";

export async function listMessages({ supabase, input }) {
  const { show, page } = checked(checkMessageList(input));
  const query = supabase
    .from("contact_messages")
    .select("*", { count: "exact" })
    .order("id", { ascending: false });
  return readPage(show === "all" ? query : query.eq("handled", show === "handled"), page);
}

export const changeMessage = async ({ supabase, id, input }) =>
  changeOne(
    supabase.from("contact_messages").update(checked(checkHandled(input))).eq("id", rowId(id)),
  );

export const deleteMessage = async ({ supabase, id }) =>
  changeOne(supabase.from("contact_messages").delete().eq("id", rowId(id)));
