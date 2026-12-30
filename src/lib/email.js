import "server-only";
import nodemailer from "nodemailer";
import { requireEnv } from "./env";

async function send(email) {
  const user = requireEnv("GMAIL_USER");
  const pass = requireEnv("GMAIL_APP_PASSWORD");

  await nodemailer
    .createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
    .sendMail({ from: user, ...email });
}

// Sends plain text only, so nothing a visitor typed can act as HTML.
export const emailSchool = async ({ subject, text, replyTo }) =>
  send({ to: requireEnv("SCHOOL_EMAIL"), replyTo, subject, text });

// Our own words only: never put anything a person typed in html.
export const emailPerson = async (address, { subject, text, html }) =>
  // As an object, so the address is always read as one address.
  send({ to: { name: "", address }, subject, text, html });
