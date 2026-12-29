import "server-only";
import nodemailer from "nodemailer";
import { db, peso } from "./db";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendOrderEmails(token: string) {
  const { data: o } = await db().from("orders").select("*, order_items(*)").eq("tracking_token", token).single();
  if (!o || o.email_status === "sent") return;
  const { data: st } = await db().from("settings").select("bakery_name, data").single();
  const s = st?.data ?? {};
  const lines = [
    `Receipt ${o.code}`, `${o.customer_name}, ${o.mobile}`, `${o.fulfillment}`, o.address,
    ...o.order_items.map((i: any) => `${i.qty} x ${i.product_name}${i.note ? ` (${i.note})` : ""}: ${peso(i.qty * i.unit_price_centavos)}`),
    `Total: ${peso(o.total_centavos)}`,
    `Payment: ${o.payment_method}, ${o.payment_status}${o.gcash_ref ? `, ref ${o.gcash_ref}` : ""}`,
    `View: ${process.env.SITE_URL}/order/${token}`, s.thanks || "Thank you for your order.",
  ];
  const mail = { from: { name: s.senderName || st?.bakery_name || "Bakery", address: process.env.GMAIL_USER! }, replyTo: s.replyTo || undefined, subject: `Receipt ${o.code}`, text: lines.join("\n"), html: `<div style="font-family:Georgia,serif;color:#2B1E16;background:#FBF7F0;padding:20px">${lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>` };
  let status = "sent";
  try {
    const t = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    await t.sendMail({ ...mail, to: s.alertEmail || process.env.OWNER_ALERT_EMAIL });
    if (o.email) await t.sendMail({ ...mail, to: o.email });
  } catch (e) { console.error("email failed", o.code, e); status = "failed"; }
  await db().from("orders").update({ email_status: status }).eq("id", o.id);
}
