import { privateRoute } from "@/lib/auth/privateRoute";
import { listPeople } from "@/server/admin/people";

export const GET = privateRoute(["admin"], listPeople);
