"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authClient, db } from "@/lib/supabase";

const BAD = "Invalid email or password";

export async function login(_: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const key = `${ip}|${email}`;
  const table = () => db().from("login_attempts");

  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const { data: tries, error } = await table().select("at").eq("key", key).gte("at", since).order("at", { ascending: false });
  if (error) return "Sign in is unavailable. Try again shortly.";
  if (tries.length >= 3) {
    const wait = Math.min(5000 * 2 ** (tries.length - 3), 300_000);
    if (Date.now() - Date.parse(tries[0].at) < wait) return "Too many attempts. Wait a few minutes and try again.";
  }
  await table().insert({ key });

  const sb = await authClient();
  const { data, error: failed } = await sb.auth.signInWithPassword({ email, password });
  if (failed || data.user?.id !== process.env.OWNER_USER_ID) {
    if (!failed) await sb.auth.signOut();
    return BAD;
  }
  await table().delete().eq("key", key);
  redirect("/");
}

export async function logout() {
  await (await authClient()).auth.signOut();
  redirect("/login");
}
