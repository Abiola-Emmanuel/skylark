import { privateRoute } from "@/lib/auth/privateRoute";
import { changeAnnouncement, deleteAnnouncement } from "@/server/admin/announcements";

export const PATCH = privateRoute(["admin"], changeAnnouncement);
export const DELETE = privateRoute(["admin"], deleteAnnouncement);
