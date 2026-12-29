import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";

// Quotes every cell and defuses text that a spreadsheet would run as a formula.
const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

export async function GET() {
  await requireOwner();
  const { data, error } = await db().from("orders").select("*").order("created_at", { ascending: false }).limit(1000);
  if (error) return new Response("Could not export. Try again.", { status: 500 });
  const rows = data.map((o) => [o.code, o.created_at, o.customer_name, o.mobile, o.fulfillment, o.address, o.payment_method, o.payment_status, o.status, (o.total_centavos / 100).toFixed(2)]);
  const csv = [["Code", "Ordered at (UTC)", "Name", "Mobile", "Type", "Address", "Payment", "Payment status", "Status", "Total"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response("\ufeff" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=orders.csv", "Cache-Control": "no-store" } });
}
