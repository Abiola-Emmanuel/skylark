import { checkContact } from "@/lib/forms/contact";
import { handleForm } from "@/lib/forms/handleForm";

const email = ({ name, email, message }) => ({
  subject: "New message from the website",
  text: `Name: ${name}
Email: ${email}

Message:
${message}`,
});

export const POST = (request) =>
  handleForm(request, { table: "contact_messages", check: checkContact, email });
