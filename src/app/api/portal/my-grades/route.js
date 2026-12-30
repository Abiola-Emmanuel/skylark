import { privateRoute } from "@/lib/auth/privateRoute";
import { readMyGrades } from "@/server/portal/myGrades";

export const GET = privateRoute(["student"], readMyGrades);
