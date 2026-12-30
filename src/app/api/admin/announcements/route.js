import { privateRoute } from "@/lib/auth/privateRoute";
import { addAnnouncement, listAnnouncements } from "@/server/admin/announcements";

export const GET = privateRoute(["admin"], listAnnouncements);
export const POST = privateRoute(["admin"], addAnnouncement);
