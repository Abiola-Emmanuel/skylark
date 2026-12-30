import { privateRoute } from "@/lib/auth/privateRoute";
import { addSubject, listSubjects } from "@/server/admin/subjects";

export const GET = privateRoute(["admin"], listSubjects);
export const POST = privateRoute(["admin"], addSubject);
