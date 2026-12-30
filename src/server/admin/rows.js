import "server-only";
import { Refusal } from "@/lib/auth/privateRoute";
import { pageSize } from "@/lib/forms/admin";

// The values from a check in src/lib/forms/admin.js, or a refusal that names each wrong field.
export function checked({ values, errors }) {
  const [first] = Object.values(errors);
  if (first) throw new Refusal(422, first, errors);
  return values;
}

export async function readPage(query, page) {
  const { data, count, error } = await query.range((page - 1) * pageSize, page * pageSize - 1);
  // The page is past the end, for example after its last row was deleted.
  if (error?.code === "PGRST103") return { rows: [], total: 0 };
  if (error) throw error;
  return { rows: data, total: count };
}

// The ids of visit requests and messages are whole numbers.
export function rowId(id) {
  if (!/^\d{1,18}$/.test(id)) throw new Refusal(404, "This does not exist.");
  return id;
}

// The database skips rows it hides or cannot find without an error, so ask which row was changed.
export async function changeOne(query) {
  const { data, error } = await query.select("id");
  if (error) throw error;
  if (!data.length) throw new Refusal(404, "This is no longer here. Someone may have deleted it.");
}
