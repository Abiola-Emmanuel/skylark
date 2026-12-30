import { privateRoute } from "@/lib/auth/privateRoute";
import { readClassGrades, saveClassGrades } from "@/server/portal/classGrades";

export const GET = privateRoute(["teacher"], readClassGrades);
export const PATCH = privateRoute(["teacher"], saveClassGrades);
