import { privateRoute } from "@/lib/auth/privateRoute";
import { readOverview } from "@/server/admin/overview";

export const GET = privateRoute(["admin"], readOverview);
