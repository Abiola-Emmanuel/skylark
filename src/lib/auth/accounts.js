import "server-only";
import { cookies } from "next/headers";
import { after } from "next/server";
import {
  checkEmailOnly,
  checkLink,
  checkLogin,
  checkReset,
  checkSignUp,
} from "../forms/account";
import { fromOurSite, logCode, readForm, reply } from "../forms/readForm";
import { getRole } from "./person";
import { homeFor } from "./roles";
import { guestClient, personClient } from "./supabase";

// What each address in src/app/api/auth does.

const tooMany = "Too many tries. Please wait an hour and try again, or call the school.";
const busy = "Our login service is busy. Please wait a few minutes and try again.";

// Emails link back to the site the form was sent from. Supabase only accepts the addresses on its own list.
const pageAddress = (request, path) => new URL(path, request.url).href;

// Always gives the same answer, at the same speed, before asking Supabase. Its answer, and the time
// an email takes to send, would show whether the address has an account.
function answerFirst(name, send) {
  after(async () => {
    try {
      const { error } = await send(guestClient().auth);
      if (error) throw error;
    } catch (error) {
      logCode(`${name}: Supabase refused, or no email was sent.`, error);
    }
  });
  return reply(200, {});
}

export async function signUp(request) {
  const { values, answer } = await readForm(request, {
    name: "sign-up",
    check: checkSignUp,
    limitKey: () => "sign-up",
    tooMany,
  });
  if (answer) return answer;

  const { full_name, email, password } = values;
  return answerFirst("sign-up", (auth) =>
    auth.signUp({
      email,
      password,
      options: {
        data: { full_name },
        emailRedirectTo: pageAddress(request, "/confirm-email"),
      },
    }),
  );
}

export async function newLink(request) {
  const { values, answer } = await readForm(request, {
    name: "new-link",
    check: checkEmailOnly,
    limitKey: () => "new-link",
    tooMany,
  });
  if (answer) return answer;

  return answerFirst("new-link", (auth) =>
    auth.resend({
      type: "signup",
      email: values.email,
      options: { emailRedirectTo: pageAddress(request, "/confirm-email") },
    }),
  );
}

export async function forgotPassword(request) {
  const { values, answer } = await readForm(request, {
    name: "forgot-password",
    check: checkEmailOnly,
    limitKey: () => "forgot-password",
    tooMany,
  });
  if (answer) return answer;

  return answerFirst("forgot-password", (auth) =>
    auth.resetPasswordForEmail(values.email, {
      redirectTo: pageAddress(request, "/reset-password"),
    }),
  );
}

export async function logIn(request) {
  const { values, answer } = await readForm(request, {
    name: "login",
    check: checkLogin,
    // The email is in the key because a whole school can share one address.
    limitKey: ({ email }) => `login:${email.toLowerCase()}`,
    tooMany,
  });
  if (answer) return answer;

  try {
    const supabase = await personClient();
    const { data, error } = await supabase.auth.signInWithPassword(values);

    // One message for all of these. "Not confirmed" alone would show that a sign-up
    // with that email was new, so the email had no account before.
    if (["invalid_credentials", "email_not_confirmed", "user_banned"].includes(error?.code))
      return reply(401, {
        message:
          "We could not log you in. Check your email and password. If you are new, confirm your email first.",
      });
    if (error?.code === "over_request_rate_limit") return reply(429, { message: busy });
    if (error) throw error;

    return reply(200, { go: homeFor(await getRole(supabase, data.user.id)) });
  } catch (error) {
    logCode("login: failed.", error);
    return reply(500, {});
  }
}

// A link that is old, already used or not real. Anything else is our problem, not the link's.
function badLink(error) {
  if (["otp_expired", "validation_failed"].includes(error.code))
    return reply(410, {
      message: "This link is old or has already been used. Please get a new one below.",
    });
  if (error.code === "over_request_rate_limit") return reply(429, { message: busy });
  throw error;
}

export async function confirmEmail(request) {
  const { values, answer } = await readForm(request, {
    name: "confirm-email",
    check: checkLink,
  });
  if (answer) return answer;

  try {
    const supabase = await personClient();
    const { data, error } = await supabase.auth.verifyOtp({
      type: "email",
      token_hash: values.token,
    });
    if (error) return badLink(error);

    return reply(200, { go: homeFor(await getRole(supabase, data.user.id)) });
  } catch (error) {
    logCode("confirm-email: failed.", error);
    return reply(500, {});
  }
}

export async function resetPassword(request) {
  const { values, answer } = await readForm(request, {
    name: "reset-password",
    check: checkReset,
  });
  if (answer) return answer;

  try {
    const { auth } = guestClient();
    const link = await auth.verifyOtp({ type: "recovery", token_hash: values.token });
    if (link.error) return badLink(link.error);

    const saved = await auth.updateUser({ password: values.password });
    // Every device, this one too, so the new password is needed everywhere.
    const ended = await auth.signOut({ scope: "global" });
    if (ended.error) logCode("reset-password: other devices may still be logged in.", ended.error);

    // Choosing the old password again is fine: it is the password they asked for.
    if (saved.error && saved.error.code !== "same_password") {
      logCode("reset-password: not saved.", saved.error);
      return reply(422, {
        message:
          saved.error.code === "weak_password"
            ? "That password is too easy to guess. Get a new link below, then choose another."
            : "Your password was not changed. Please get a new link below and try again.",
      });
    }
    return reply(200, {});
  } catch (error) {
    logCode("reset-password: failed.", error);
    return reply(500, {});
  }
}

// A plain form posts here, so the browser loads a fresh page and forgets the private one.
export async function logOut(request) {
  if (!fromOurSite(request)) return new Response(null, { status: 403 });

  const { error } = await (await personClient()).auth.signOut({ scope: "local" });
  if (error) logCode("logout: Supabase did not answer.", error);

  // Also when Supabase cannot be reached, so this device is always logged out.
  const store = await cookies();
  for (const { name } of store.getAll())
    if (name.startsWith("sb-")) store.delete(name);

  return new Response(null, { status: 303, headers: { Location: "/login" } });
}
