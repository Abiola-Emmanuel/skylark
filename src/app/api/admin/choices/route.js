import { privateRoute } from "@/lib/auth/privateRoute";
import { readChoices } from "@/server/admin/choices";

export const GET = privateRoute(["admin"], readChoices);
