import { privateRoute } from "@/lib/auth/privateRoute";
import { startUpload } from "@/server/portal/notes";

export const POST = privateRoute(["teacher"], startUpload);
