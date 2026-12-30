import { privateRoute } from "@/lib/auth/privateRoute";
import { listVisits } from "@/server/admin/visits";

export const GET = privateRoute(["admin"], listVisits);
