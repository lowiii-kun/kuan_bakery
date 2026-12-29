import "server-only";
import { redirect } from "next/navigation";
import { authClient } from "./supabase";

/** Call at the top of every protected page, action and route. */
export async function requireOwner() {
  const { data } = await (await authClient()).auth.getUser();
  if (!data.user || data.user.id !== process.env.OWNER_USER_ID) redirect("/login");
  return data.user;
}
