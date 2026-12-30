import { privateRoute } from "@/lib/auth/privateRoute";
import { addTeaching, listTeaching } from "@/server/admin/teaching";

export const GET = privateRoute(["admin"], listTeaching);
export const POST = privateRoute(["admin"], addTeaching);
