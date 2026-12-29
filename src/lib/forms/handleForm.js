import "server-only";
import { createHmac } from "node:crypto";
import { after } from "next/server";
import { emailSchool } from "../email";
import { requireEnv } from "../env";
import { supabaseAdmin } from "../supabase";

const reply = (status, body) => Response.json(body, { status });

// Vercel sets this header itself, so a visitor cannot fake it there.
// shortcut: another host may pass on a faked one, check this before moving.
function senderHash(request) {
  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHmac("sha256", requireEnv("SUPABASE_SECRET_KEY"))
    .update(`form-sender:${address}`)
    .digest("hex");
}

// Database and email error messages can repeat what the visitor typed, so log only the code.
const logCode = (what, error) =>
  console.error(`${what} Code: ${error.code || error.name || "none"}`);

// Checks, limits, saves, then emails the school.
export async function handleForm(request, { table, check, email }) {
  const input = await request.json().catch(() => null);
  if (!input) return reply(400, { message: "The form could not be read." });

  // Hidden field. People never see it, so only a bot fills it. It is told all went well.
  if (input.subject) {
    console.warn(`${table}: hidden field was filled, nothing saved.`);
    return reply(200, {});
  }

  const { values, errors } = check(input);
  if (Object.keys(errors).length) return reply(422, { errors });

  try {
    const supabase = supabaseAdmin();

    const limit = await supabase.rpc("count_form_send", {
      sender: senderHash(request),
    });
    if (limit.error) throw limit.error;
    if (!limit.data)
      return reply(429, {
        message:
          "You have sent this several times. Please wait an hour and try again, or call the school.",
      });

    const saved = await supabase.from(table).insert(values);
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
