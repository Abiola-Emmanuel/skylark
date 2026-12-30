import { privateRoute } from "@/lib/auth/privateRoute";
import { addAnnouncement, listAnnouncements } from "@/server/portal/announcements";

export const GET = privateRoute(["student", "teacher"], listAnnouncements);
export const POST = privateRoute(["teacher"], addAnnouncement);
