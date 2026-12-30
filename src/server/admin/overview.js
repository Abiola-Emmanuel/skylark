import "server-only";

async function countRows(query) {
  const { count, error } = await query;
  if (error) throw error;
  return count;
}

export async function readOverview({ supabase }) {
  const onlyCount = { count: "exact", head: true };
  const [waiting, visits, messages] = await Promise.all([
    countRows(supabase.rpc("people", {}, onlyCount).eq("email_confirmed", true).is("role", null)),
    countRows(supabase.from("visit_requests").select("id", onlyCount).eq("status", "new")),
    countRows(supabase.from("contact_messages").select("id", onlyCount).eq("handled", false)),
  ]);
  return { waiting, visits, messages };
}
