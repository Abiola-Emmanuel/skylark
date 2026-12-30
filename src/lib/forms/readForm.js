import "server-only";
import { createHmac } from "node:crypto";
import { requireEnv } from "../env";
import { supabaseAdmin } from "../supabase";

export const reply = (status, body) => Response.json(body, { status });

// Database, login and email error messages can repeat what the visitor typed, so log only the code.
export const logCode = (what, error) =>
  console.error(`${what} Code: ${error.code || error.name || "none"}`);

// Browsers say where a request came from. Another site must not send our forms for a visitor.
export function fromOurSite(request) {
  const site = request.headers.get("sec-fetch-site");
  return !site || site === "same-origin";
}

// Vercel sets this header itself, so a visitor cannot fake it there.
// shortcut: another host may pass on a faked one, check this before moving.
function senderHash(request, key) {
  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHmac("sha256", requireEnv("SUPABASE_SECRET_KEY"))
    .update(`${key}:${address}`)
    .digest("hex");
}

// Reads and checks what was sent. Gives { values }, or { answer } when the visitor should get that at once.
// limitKey is optional and takes the values. Each different key has its own 20 sends an hour from one address.
export async function readForm(request, { name, check, limitKey, tooMany }) {
  if (!fromOurSite(request))
    return { answer: reply(403, { message: "Please send this from our website." }) };

  const input = await request.json().catch(() => null);
  if (!input)
    return { answer: reply(400, { message: "The form could not be read." }) };

  // Hidden field. People never see it, so only a bot fills it. It is told all went well.
  if (input.subject) {
    console.warn(`${name}: hidden field was filled, nothing done.`);
    return { answer: reply(200, {}) };
  }

  const { values, errors } = check(input);
  if (Object.keys(errors).length) return { answer: reply(422, { errors }) };

  if (limitKey) {
    try {
      const limit = await supabaseAdmin().rpc("count_form_send", {
        sender: senderHash(request, limitKey(values)),
      });
      if (limit.error) throw limit.error;
      if (!limit.data) return { answer: reply(429, { message: tooMany }) };
    } catch (error) {
      logCode(`${name}: could not count this send.`, error);
      return { answer: reply(500, {}) };
    }
  }

  return { values };
}
