import { privateRoute } from "@/lib/auth/privateRoute";
import { listMessages } from "@/server/admin/messages";

export const GET = privateRoute(["admin"], listMessages);
