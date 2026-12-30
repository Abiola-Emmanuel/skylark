import "server-only";
import { checkVisitList, checkVisitStatus } from "@/lib/forms/admin";
import { changeOne, checked, readPage, rowId } from "./rows";

export async function listVisits({ supabase, input }) {
  const { status, page } = checked(checkVisitList(input));
  // The id counts up, so this is newest first.
  const query = supabase
    .from("visit_requests")
    .select("*", { count: "exact" })
    .order("id", { ascending: false });
  return readPage(status === "all" ? query : query.eq("status", status), page);
}

export const changeVisit = async ({ supabase, id, input }) =>
  changeOne(
    supabase.from("visit_requests").update(checked(checkVisitStatus(input))).eq("id", rowId(id)),
  );

export const deleteVisit = async ({ supabase, id }) =>
  changeOne(supabase.from("visit_requests").delete().eq("id", rowId(id)));
