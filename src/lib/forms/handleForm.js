import "server-only";
import { after } from "next/server";
import { emailSchool } from "../email";
import { supabaseAdmin } from "../supabase";
import { logCode, readForm, reply } from "./readForm";

// Checks, limits, saves, then emails the school.
export async function handleForm(request, { table, check, email }) {
  const { values, answer } = await readForm(request, {
    name: table,
    check,
    limitKey: () => "form-sender",
    tooMany:
      "You have sent this several times. Please wait an hour and try again, or call the school.",
  });
  if (answer) return answer;

  try {
    const saved = await supabaseAdmin().from(table).insert(values);
    if (saved.error) throw saved.error;
  } catch (error) {
    logCode(`${table}: not saved.`, error);
    return reply(500, {});
  }

  // Runs after the visitor has their answer. The request is already saved if this fails.
  after(async () => {
    try {
      await emailSchool({ ...email(values), replyTo: values.email });
    } catch (error) {
      logCode(`${table}: saved, but the email to the school failed.`, error);
    }
  });

  return reply(200, {});
}
