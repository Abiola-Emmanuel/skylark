import { privateRoute } from "@/lib/auth/privateRoute";
import { changePerson, deletePerson } from "@/server/admin/people";

export const PATCH = privateRoute(["admin"], changePerson);
export const DELETE = privateRoute(["admin"], deletePerson);
