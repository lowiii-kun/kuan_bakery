"use server";
import { db } from "@/lib/db";
import { sendOrderEmails } from "@/lib/mail";

const MESSAGES: Record<string, string> = {
  shop_closed: "The shop is not taking orders right now.", too_many: "Too many orders from this number. Try again later.",
  unavailable: "An item is no longer available. Refresh the menu.", bad_payment: "That payment method is unavailable.",
};

export async function placeOrder(form: FormData): Promise<{ token?: string; error?: string }> {
  const f = (k: string) => String(form.get(k) ?? "").trim().slice(0, 300);
  if (f("website")) return { error: "Order could not be sent." };
  const mobile = f("mobile").replace(/[\s-]/g, "").replace(/^\+63/, "0");
  if (!/^09\d{9}$/.test(mobile)) return { error: "Enter a mobile number like 0917 123 4567." };
  const payment = f("payment"), fulfillment = f("fulfillment");
  if (!f("name") || !f("address")) return { error: "Name and address are required." };
  if (!["cash", "gcash"].includes(payment) || !["pickup", "delivery"].includes(fulfillment)) return { error: "Choose delivery and payment." };
  if (f("email") && !/^\S+@\S+\.\S+$/.test(f("email"))) return { error: "Check the email address." };
  if (payment === "gcash" && !f("ref")) return { error: "Enter the GCash reference number." };
  let items;
  try { items = JSON.parse(String(form.get("items"))); } catch { return { error: "Your cart is empty." }; }

  let proof = "";
  const file = form.get("proof");
  if (payment === "gcash" && file instanceof File && file.size) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (file.size > 900_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return { error: "Choose a different screenshot." };
    proof = `proofs/${crypto.randomUUID()}.jpg`;
    const up = await db().storage.from("private-uploads").upload(proof, bytes, { contentType: "image/jpeg" });
    if (up.error) return { error: "The screenshot did not upload. Try again." };
  }
  const { data, error } = await db().rpc("place_order", { p: { key: f("key"), name: f("name"), mobile, email: f("email"), address: f("address"), fulfillment, payment, ref: f("ref"), proof, items } });
  if (error) return { error: MESSAGES[error.message] ?? "Order could not be sent. Try again." };
  await sendOrderEmails(data);
  return { token: data };
}
