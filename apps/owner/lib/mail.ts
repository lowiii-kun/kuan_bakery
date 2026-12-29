import "server-only";
import nodemailer from "nodemailer";
import { db } from "./supabase";

export async function tell(o: any, message: string) {
  if (!o.email) return `No email on file. Text ${o.mobile}.`;
  try {
    const t = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    const { data: st } = await db().from("settings").select("bakery_name, data").single();
    await t.sendMail({ from: { name: st?.data.senderName || st?.bakery_name || "Bakery", address: process.env.GMAIL_USER! }, replyTo: st?.data.replyTo || undefined, to: o.email, subject: `Order ${o.code}`, text: `Hi ${o.customer_name},\n\n${message}\n\n${o.tracking_token ? `${process.env.STORE_URL}/order/${o.tracking_token}` : ""}` });
    return "Customer emailed.";
  } catch (e) { console.error(e); return `Email failed. Text ${o.mobile}.`; }
}
