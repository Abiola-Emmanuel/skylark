import { privateRoute } from "@/lib/auth/privateRoute";
import { changeLesson, deleteLesson } from "@/server/admin/timetable";

export const PATCH = privateRoute(["admin"], changeLesson);
export const DELETE = privateRoute(["admin"], deleteLesson);
