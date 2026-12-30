import "server-only";
import { checkSettings } from "@/lib/forms/admin";
import { changeOne, checked } from "./rows";

export async function readSettings({ supabase }) {
  const { data, error } = await supabase.from("school_settings").select("school_year, term").single();
  if (error) throw error;
  return data;
}

// The only row has the id true.
export const changeSettings = async ({ supabase, input }) =>
  changeOne(supabase.from("school_settings").update(checked(checkSettings(input))).eq("id", true));
