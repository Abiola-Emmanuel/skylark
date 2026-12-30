import "server-only";
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { Refusal } from "@/lib/auth/privateRoute";
import { checkNoteList, checkTitle, checkUpload, checkUploaded } from "@/lib/forms/portal";
import { logCode } from "@/lib/forms/readForm";
import { kindOf, maxFileSize } from "@/lib/noteFiles";
import { changeOne, checked, readPage, rowId } from "@/server/admin/rows";
import { isReally } from "./realFile";
import { mustTeach } from "./teaching";

// How long a link to open a file works, in seconds.
const linkLife = 60;

const filesOf = (supabase) => supabase.storage.from("notes");

export const selectNotes = (supabase) =>
  supabase
    .from("notes")
    .select("id, created_at, title, class_id, class:classes(name), subject:subjects(name)", { count: "exact" })
    .order("id", { ascending: false });

export async function listNotes({ supabase, input }) {
  const { page, subject_id } = checked(checkNoteList(input));
  const notes = selectNotes(supabase);
  return readPage(subject_id ? notes.eq("subject_id", subject_id) : notes, page);
}

async function removeFiles(supabase, paths) {
  const { error } = await filesOf(supabase).remove(paths);
  if (error) logCode("notes: a file was not removed. The next upload tries again.", error);
}

// Removes files that never became a note, for example when the page was closed during the upload.
// Newest first is enough, because every upload does this. An hour leaves uploads that are still going alone.
async function removeForgotten(supabase, folder) {
  const { data: files, error } = await filesOf(supabase).list(folder, {
    limit: 100,
    sortBy: { column: "created_at", order: "desc" },
  });
  if (error) throw error;

  const old = files
    .filter(({ created_at }) => Date.parse(created_at) < Date.now() - 60 * 60 * 1000)
    .map(({ name }) => `${folder}/${name}`);
  if (!old.length) return;

  const used = await supabase.from("notes").select("file_path").in("file_path", old);
  if (used.error) throw used.error;
  const forgotten = old.filter((path) => !used.data.some(({ file_path }) => file_path === path));
  if (forgotten.length) await removeFiles(supabase, forgotten);
}

// Step 1: a link for the browser to send one file straight to storage, because Vercel limits
// the size of a request to us. The link cannot replace a file that is already there.
export async function startUpload({ supabase, input }) {
  const { class_id, subject_id, file } = checked(checkUpload(input));
  await mustTeach(supabase, class_id, subject_id);

  const folder = `${class_id}/${subject_id}`;
  const path = `${folder}/${randomUUID()}.${file.ending}`;
  const { data, error } = await filesOf(supabase).createSignedUploadUrl(path);
  if (error) throw error;

  after(() =>
    removeForgotten(supabase, folder).catch((error) => logCode("notes: old files were not checked.", error)),
  );
  return { path, url: data.signedUrl, type: file.type };
}

// Step 2: looks at what really arrived, and only then makes the note.
export async function finishUpload({ supabase, input }) {
  const { path, title } = checked(checkUploaded(input));
  const [class_id, subject_id] = path.split("/").map(Number);
  await mustTeach(supabase, class_id, subject_id);

  // Sent twice, because the first answer got lost. Its file must not be removed below.
  const made = await supabase.from("notes").select("id").eq("file_path", path);
  if (made.error) throw made.error;
  if (made.data.length) return;

  const { data: file, error } = await filesOf(supabase).download(path);
  // Storage says 400 with the true code inside.
  if (error && [error.status, Number(error.statusCode)].includes(404))
    throw new Refusal(409, "The file did not arrive. Please try again.");
  if (error) throw error;

  const { ending, type } = kindOf(path);
  const isGood =
    file.size <= maxFileSize &&
    file.type.split(";")[0] === type &&
    isReally(Buffer.from(await file.arrayBuffer()), ending);
  if (!isGood) {
    await removeFiles(supabase, [path]);
    const why = `This is not a real ${ending.toUpperCase()} file, or it is damaged. Open it on your device, save it again, then choose the new file.`;
    throw new Refusal(422, why, { file: why });
  }

  await changeOne(supabase.from("notes").insert({ class_id, subject_id, title, file_path: path }), {
    notes_file_path_key: "This note is already there. Reload the page.",
  });
}

export const renameNote = async ({ supabase, id, input }) =>
  changeOne(supabase.from("notes").update(checked(checkTitle(input))).eq("id", rowId(id)));

async function pathOf(supabase, id) {
  const { data, error } = await supabase.from("notes").select("file_path").eq("id", rowId(id)).maybeSingle();
  if (error) throw error;
  if (!data) throw new Refusal(404, "This note is no longer here. Someone may have deleted it.");
  return data.file_path;
}

// The note first: a file without a note is private, but a note without a file is broken.
export async function deleteNote({ supabase, id }) {
  const path = await pathOf(supabase, id);
  await changeOne(supabase.from("notes").delete().eq("id", id));
  await removeFiles(supabase, [path]);
}

// The link works for anyone who has it, so it must be short.
export async function openNote({ supabase, id }) {
  const { data, error } = await filesOf(supabase).createSignedUrl(await pathOf(supabase, id), linkLife);
  if (error) throw error;
  return { url: data.signedUrl };
}
