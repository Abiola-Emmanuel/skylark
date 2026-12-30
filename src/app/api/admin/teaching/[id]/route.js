import { privateRoute } from "@/lib/auth/privateRoute";
import { changeTeaching, deleteTeaching } from "@/server/admin/teaching";

export const PATCH = privateRoute(["admin"], changeTeaching);
export const DELETE = privateRoute(["admin"], deleteTeaching);
