import { privateRoute } from "@/lib/auth/privateRoute";
import { changeSubject, deleteSubject } from "@/server/admin/subjects";

export const PATCH = privateRoute(["admin"], changeSubject);
export const DELETE = privateRoute(["admin"], deleteSubject);
