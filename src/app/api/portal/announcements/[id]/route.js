import { privateRoute } from "@/lib/auth/privateRoute";
import { changeAnnouncement, deleteAnnouncement } from "@/server/portal/announcements";

export const PATCH = privateRoute(["teacher"], changeAnnouncement);
export const DELETE = privateRoute(["teacher"], deleteAnnouncement);
