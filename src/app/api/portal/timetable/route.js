import { privateRoute } from "@/lib/auth/privateRoute";
import { readWeek } from "@/server/portal/timetable";

export const GET = privateRoute(["student", "teacher"], readWeek);
