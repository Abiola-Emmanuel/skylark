import "server-only";
import { connection } from "next/server";
import { fromOurSite, logCode } from "../forms/readForm";
import { getPerson } from "./person";

// Throw this to tell the person why something was not done.
export class Refusal extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// Private answers are never kept by the browser or by a shared cache.
const reply = (status, body) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

// Every private API route is made with this, so none can skip the check:
//   export const GET = privateRoute(["admin"], listPeople);
// The action gets { me, supabase, id, input, request } and gives back what to send.
// Every failure is sent as { message }, plus { errors } by field name when the input is wrong.
export const privateRoute = (roles, action) => async (request, { params }) => {
  // Outside the try: this stops Next.js from running the route before a real request.
  await connection();

  try {
    if (!fromOurSite(request)) throw new Refusal(403, "Please do this from our website.");

    const me = await getPerson();
    if (!me) throw new Refusal(401, "You are logged out. Please log in again.");
    if (!roles.includes(me.role)) throw new Refusal(403, "You do not have access to this.");

    let input = Object.fromEntries(request.nextUrl.searchParams);
    if (request.method === "POST" || request.method === "PATCH") {
      input = await request.json().catch(() => null);
      if (!input || typeof input !== "object")
        throw new Refusal(400, "What you sent could not be read.");
    }

    // Addresses without an [id] have no params.
    const { id } = (await params) ?? {};
    return reply(200, (await action({ me, supabase: me.supabase, id, input, request })) ?? {});
  } catch (error) {
    if (error instanceof Refusal)
      return reply(error.status, { message: error.message, errors: error.errors });

    logCode(`${request.method} ${request.nextUrl.pathname}: failed.`, error);
    return reply(500, { message: "Something went wrong on our side. Please try again." });
  }
};
