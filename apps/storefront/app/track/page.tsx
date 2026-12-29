import { headers } from "next/headers";
import { redirect } from "next/navigation";
import I from "../Icon";
import { db } from "@/lib/db";

async function find(f: FormData) {
  "use server";
  const h = await headers();
  const key = `track|${h.get("x-forwarded-for")?.split(",")[0] ?? "local"}`;
  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const { count } = await db().from("login_attempts").select("id", { count: "exact", head: true }).eq("key", key).gte("at", since);
  if (count === null || count >= 10) redirect("/track?msg=wait");
  await db().from("login_attempts").insert({ key });
  const mobile = String(f.get("mobile")).replace(/[\s-]/g, "").replace(/^\+63/, "0");
  const { data } = await db().from("orders").select("tracking_token").eq("code", String(f.get("code")).trim().toUpperCase()).eq("mobile", mobile).maybeSingle();
  redirect(data ? `/order/${data.tracking_token}` : "/track?msg=none");
}

export default async function Track({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  return (
    <main>
      <h1>Track my order</h1>
      <form action={find}>
        <label>Order code<input name="code" placeholder="BK-2026-0001" required /></label>
        <label>Mobile number<input name="mobile" type="tel" required /></label>
        {msg && <p role="alert">{msg === "wait" ? "Too many tries. Wait a few minutes." : "No order matches that code and number."}</p>}
        <button><I n="search" />Find order</button>
      </form>
      <p><a href="/">Back to menu</a></p>
      <p><a href="/#contact">Contact us</a></p>
    </main>
  );
}
