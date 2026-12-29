import "server-only";
import nodemailer from "nodemailer";
import { requireEnv } from "./env";

// Sends plain text only, so nothing a visitor typed can act as HTML.
export async function emailSchool({ subject, text, replyTo }) {
  const user = requireEnv("GMAIL_USER");
  const pass = requireEnv("GMAIL_APP_PASSWORD");
  const to = requireEnv("SCHOOL_EMAIL");

  await nodemailer
    .createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
    .sendMail({ from: user, to, replyTo, subject, text });
}
