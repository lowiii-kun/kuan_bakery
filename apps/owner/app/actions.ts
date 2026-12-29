"use server";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { authClient, db } from "@/lib/supabase";
import { saveImage } from "@/lib/util";
import { tell } from "@/lib/mail";
import { TEXT_KEYS } from "@/lib/settings";

const text = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const done = (path: string, msg: string): never => redirect(`${path}?msg=${encodeURIComponent(msg)}`);
const cents = (v: string) => Math.round(Number(v) * 100);

export async function updateOrder(f: FormData) {
  await requireOwner();
  const id = text(f, "id"), path = `/orders/${id}`, to = text(f, "to"), pay = text(f, "pay");
  const { data: o } = await db().from("orders").select("*").eq("id", id).single();
  if (!o) done("/orders", "Order not found.");
  let msg = "Saved.";
  if (to) {
    if (to !== "completed" && to !== "cancelled") done(path, "Unknown action.");
    if (o.status === "completed" || o.status === "cancelled") done(path, "This order is already closed.");
    const reason = text(f, "reason") || "No reason given";
    const change = { status: to, ...(to === "cancelled" && { owner_note: [o.owner_note, `Cancelled: ${reason}`].filter(Boolean).join(". ") }) };
    const { data } = await db().from("orders").update(change).eq("id", id).eq("status", o.status).select("id");
    if (!data?.length) done(path, "This order already changed.");
  } else if (["unpaid", "paid", "refunded"].includes(pay)) {
    const { error } = await db().from("orders").update({ payment_status: pay }).eq("id", id);
    if (error) done(path, "Could not save.");
  } else {
    const { error } = await db().from("orders").update({ owner_note: text(f, "note", 1000) }).eq("id", id);
    if (error) done(path, "Could not save.");
  }
  done(path, msg);
}

export async function saveProduct(f: FormData) {
  await requireOwner();
  const id = text(f, "id"), name = text(f, "name", 100), price = cents(text(f, "price"));
  const status = text(f, "status");
  if (!name || !(price >= 0)) done("/products", "Enter a name and a price.");
  const row: Record<string, unknown> = { name, price_centavos: price, description: text(f, "description"), status };
  try { const photo = await saveImage(f.get("photo")); if (photo) row.photo_path = photo; }
  catch { done("/products", "That photo did not upload."); }
  const { error } = id
    ? await db().from("products").update(row).eq("id", id)
    : await db().from("products").insert({ ...row, slug: crypto.randomUUID() });
  done("/products", error ? "Could not save." : "Product saved.");
}

export async function saveSettings(f: FormData) {
  await requireOwner();
  const { data: s, error: readError } = await db().from("settings").select("data").single();
  if (readError) done("/settings", "Could not save. Try again.");
  if (f.get("cashOn") !== "on" && !text(f, "gcashNumber")) done("/settings", "Keep cash or GCash switched on.");
  const data: Record<string, unknown> = { ...s!.data };
  for (const k of TEXT_KEYS) data[k] = text(f, k, 500);
  for (const k of ["cashOn", "deliveryOn", "paused"]) data[k] = f.get(k) === "on";
  for (const [field, k] of [["qr", "gcashQr"], ["logo", "logo"], ["banner", "banner"]]) {
    try { const path = await saveImage(f.get(field)); if (path) data[k] = path; }
    catch { done("/settings", "An image did not upload."); }
    if (f.get(`remove_${field}`)) data[k] = "";
  }
  data.prefix = String(data.prefix).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const { error } = await db().from("settings").update({ bakery_name: text(f, "bakeryName", 80), data }).eq("id", 1);
  done("/settings", error ? "Could not save." : "Settings saved.");
}

export async function testEmail() {
  await requireOwner();
  const { data: s } = await db().from("settings").select("data").single();
  const to = s?.data.alertEmail || process.env.GMAIL_USER;
  done("/settings", await tell({ email: to, customer_name: "Owner", code: "TEST" }, "Your email settings work."));
}

export async function changeEmail(f: FormData) {
  const user = await requireOwner();
  const email = text(f, "email").toLowerCase();
  const check = await (await authClient()).auth.signInWithPassword({ email: user.email!, password: String(f.get("current") ?? "") });
  if (check.error) done("/settings", "Current password is wrong.");
  const { error } = await db().auth.admin.updateUserById(user.id, { email, email_confirm: true });
  done("/settings", error ? "Could not change the email." : "Sign-in email changed.");
}

export async function removeProduct(f: FormData) {
  await requireOwner();
  const { data, error } = await db().from("products").delete().eq("id", text(f, "id")).select("photo_path");
  if (data?.[0]?.photo_path) await db().storage.from("public-media").remove([data[0].photo_path]);
  done("/products", error || !data?.length ? "Could not remove the product." : "Product removed.");
}

export async function changePassword(f: FormData) {
  const user = await requireOwner();
  const sb = await authClient(), next = String(f.get("next") ?? "");
  if (next.length < 12) done("/settings", "Use 12 or more characters.");
  const check = await sb.auth.signInWithPassword({ email: user.email!, password: String(f.get("current") ?? "") });
  if (check.error) done("/settings", "Current password is wrong.");
  const { error } = await sb.auth.updateUser({ password: next });
  if (!error) await sb.auth.signOut({ scope: "others" });
  done("/settings", error ? "Could not change the password." : "Password changed. Other devices are signed out.");
}

export async function resend(f: FormData) {
  await requireOwner();
  const id = text(f, "id");
  const { data: o } = await db().from("orders").select("*, order_items(*)").eq("id", id).single();
  if (!o) done("/orders", "Order not found.");
  const items = o.order_items.map((i: any) => `${i.qty} x ${i.product_name}`).join("\n");
  done(`/orders/${id}`, await tell(o, `Your receipt:\n${items}\nTotal: PHP ${(o.total_centavos / 100).toFixed(2)}`));
}
