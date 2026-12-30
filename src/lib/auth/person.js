import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { homeFor, sendAway } from "./roles";
import { personClient } from "./supabase";

// The logged-in person, their role, and a database connection that acts as them. Or null.
// cache: a page and the layout around it share one answer.
export const getPerson = cache(async () => {
  // Only for a real visit, never while Next.js prepares a page or a link early.
  await connection();
  const supabase = await personClient();
  // Asks Supabase every time, so a login ended by a password reset stops working at once.
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, role: await getRole(supabase, data.user.id), supabase };
});

export async function getRole(supabase, id) {
  // Filter by id, because admins can read everyone's profile.
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data.role;
}

// Call at the top of every private page. page is "/waiting", "/portal" or "/admin".
// Private API routes use privateRoute.js instead.
export async function requirePerson(page) {
  const person = await getPerson();
  const elsewhere = sendAway(person, page);
  if (elsewhere) redirect(elsewhere);
  return person;
}

// Sends someone who is already logged in to their own page.
export async function skipLogin() {
  const person = await getPerson();
  if (person) redirect(homeFor(person.role));
}
