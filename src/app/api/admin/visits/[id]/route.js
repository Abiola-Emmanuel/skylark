import { privateRoute } from "@/lib/auth/privateRoute";
import { changeVisit, deleteVisit } from "@/server/admin/visits";

export const PATCH = privateRoute(["admin"], changeVisit);
export const DELETE = privateRoute(["admin"], deleteVisit);
