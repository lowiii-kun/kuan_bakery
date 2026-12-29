import I from "@/components/Icon";
import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { peso } from "@/lib/util";
import { LABEL } from "@/lib/status";
import Nav from "@/components/Nav";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; msg?: string; way?: string; pay?: string }> }) {
  await requireOwner();
  const { status = "", q = "", msg, way = "", pay = "" } = await searchParams;
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "").slice(0, 50);
  let query = db().from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  if (LABEL[status]) query = query.eq("status", status);
  if (way) query = query.eq("fulfillment", way);
  if (pay) query = query.eq("payment_method", pay);
  if (term) query = query.or(`code.ilike.%${term}%,customer_name.ilike.%${term}%,mobile.ilike.%${term}%`);
  const { data, error } = await query;
  return (
    <main>
      <Nav msg={msg} />
      <h1>Orders</h1>
      <p className="row"><Link href="/orders">All</Link>{Object.entries(LABEL).map(([k, v]) => <Link key={k} href={`/orders?status=${k}`}>{v}</Link>)}</p>
      <form className="row"><input name="q" defaultValue={q} placeholder="Code, name or mobile" aria-label="Search orders" /><input type="hidden" name="status" value={status} /><select name="way" defaultValue={way} aria-label="Pick-up or delivery"><option value="">Pick-up and delivery</option><option value="pickup">Pick-up</option><option value="delivery">Delivery</option></select><select name="pay" defaultValue={pay} aria-label="Payment method"><option value="">All payments</option><option value="cash">Cash</option><option value="gcash">GCash</option></select><button className="quiet"><I n="search" />Search</button> <a href="/orders/export"><I n="down" />Export all to CSV</a></form>
      {error ? <p role="alert">Could not load orders.</p> : !data.length ? <p>No orders here.</p> : data.map((o) => (
        <Link key={o.id} href={`/orders/${o.id}`} className="card">
          <h2><span>{o.customer_name}</span><i /><span>{peso(o.total_centavos)}</span></h2>
          <span>{o.code}, {LABEL[o.status] ?? o.status}<br />{o.fulfillment === "delivery" ? "Delivery" : "Pick-up"}, payment {o.payment_status}</span>
        </Link>
      ))}
    </main>
  );
}
