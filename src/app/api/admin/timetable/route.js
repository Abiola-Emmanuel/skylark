import { privateRoute } from "@/lib/auth/privateRoute";
import { addLesson, readTimetable } from "@/server/admin/timetable";

export const GET = privateRoute(["admin"], readTimetable);
export const POST = privateRoute(["admin"], addLesson);
