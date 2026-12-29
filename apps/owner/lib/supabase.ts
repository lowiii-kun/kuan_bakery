import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const cookieSafety = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };

export async function authClient() {
  const jar = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try { list.forEach((c) => jar.set(c.name, c.value, { ...c.options, ...cookieSafety })); }
        catch { /* read-only during page render; proxy.ts refreshes the session */ }
      },
    },
  });
}

export const db = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
