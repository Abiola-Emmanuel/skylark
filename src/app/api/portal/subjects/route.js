import { privateRoute } from "@/lib/auth/privateRoute";
import { readMySubjects } from "@/server/portal/subjects";

export const GET = privateRoute(["student"], readMySubjects);
