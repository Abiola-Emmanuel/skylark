import { privateRoute } from "@/lib/auth/privateRoute";
import { changeMessage, deleteMessage } from "@/server/admin/messages";

export const PATCH = privateRoute(["admin"], changeMessage);
export const DELETE = privateRoute(["admin"], deleteMessage);
