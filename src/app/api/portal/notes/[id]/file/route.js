import { privateRoute } from "@/lib/auth/privateRoute";
import { openNote } from "@/server/portal/notes";

export const GET = privateRoute(["student", "teacher"], openNote);
