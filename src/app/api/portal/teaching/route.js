import { privateRoute } from "@/lib/auth/privateRoute";
import { readTeaching } from "@/server/portal/teaching";

export const GET = privateRoute(["teacher"], readTeaching);
