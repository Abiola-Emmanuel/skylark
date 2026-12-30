import { privateRoute } from "@/lib/auth/privateRoute";
import { readHome } from "@/server/portal/home";

export const GET = privateRoute(["student", "teacher"], readHome);
