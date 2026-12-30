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

// Every id is a whole number, except a person's.
export function rowId(id) {
  if (!/^\d{1,18}$/.test(id)) throw new Refusal(404, "This does not exist.");
  return id;
}

// Adds, changes or deletes one row. The database skips rows it hides or cannot find without an error,
// so ask which row was changed.
// words says why the database refused: { rule name or error code: message, or a function that finds it }.
export async function changeOne(query, words = {}) {
  const { data, error } = await query.select("id");
  if (error) {
    const rule = Object.keys(words).find((key) => error.code === key || error.message.includes(`"${key}"`));
    if (!rule) throw error;
    const message = words[rule];
    throw new Refusal(409, typeof message === "function" ? await message() : message);
  }
  if (!data.length) throw new Refusal(404, "This is no longer here. Someone may have deleted it.");
}
