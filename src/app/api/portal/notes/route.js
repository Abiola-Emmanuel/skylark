import { privateRoute } from "@/lib/auth/privateRoute";
import { finishUpload, listNotes } from "@/server/portal/notes";

export const GET = privateRoute(["student", "teacher"], listNotes);
export const POST = privateRoute(["teacher"], finishUpload);
