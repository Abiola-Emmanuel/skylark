import { privateRoute } from "@/lib/auth/privateRoute";
import { changeSettings, readSettings } from "@/server/admin/settings";

export const GET = privateRoute(["admin"], readSettings);
export const PATCH = privateRoute(["admin"], changeSettings);
