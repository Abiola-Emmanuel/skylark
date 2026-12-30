import { privateRoute } from "@/lib/auth/privateRoute";
import { deleteNote, renameNote } from "@/server/portal/notes";

export const PATCH = privateRoute(["teacher"], renameNote);
export const DELETE = privateRoute(["teacher"], deleteNote);
