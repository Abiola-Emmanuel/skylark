import { fullDate } from "@/lib/dates";
import { handleForm } from "@/lib/forms/handleForm";
import { checkVisit } from "@/lib/forms/visit";

const email = (visit) => ({
  subject: `Visit request for ${fullDate.format(new Date(visit.visit_date))}`,
  text: `Name: ${visit.name}
Phone: ${visit.phone}
Email: ${visit.email}
Date: ${fullDate.format(new Date(visit.visit_date))}
Class: ${visit.class_of_interest}

Note:
${visit.note || "None"}`,
});

export const POST = (request) =>
  handleForm(request, { table: "visit_requests", check: checkVisit, email });
