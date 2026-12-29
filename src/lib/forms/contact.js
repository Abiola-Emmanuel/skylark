import { checkEmail, checkName, checkText, collect } from "./checks.js";

// Field names match the columns of contact_messages.
export function checkContact(input) {
  return collect({
    name: checkName(input.name),
    email: checkEmail(input.email),
    message: checkText(input.message, {
      max: 3000,
      required: "Enter your message.",
    }),
  });
}
