import I from "@/components/Icon";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { peso, today } from "@/lib/util";
import Nav from "@/components/Nav";
import { logout } from "./login/actions";

export default async function Home() {
  await requireOwner();
  const [fresh, due, sales] = await Promise.all([
    db().from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    db().from("orders").select("order_items(product_name, qty)").in("status", ["new", "confirmed", "baking"]),
    db().from("orders").select("total_centavos").eq("status", "completed").gte("created_at", `${today(6)}T00:00:00+08:00`),
  ]);
  if (fresh.error || due.error || sales.error) return <main><Nav /><p role="alert">Could not load. Refresh the page.</p></main>;
  const bake = new Map<string, number>();
  due.data.forEach((o) => o.order_items.forEach((i) => bake.set(i.product_name, (bake.get(i.product_name) ?? 0) + i.qty)));
  return (
    <main>
      <Nav />
      <h1>To bake</h1>
      {bake.size ? [...bake].map(([n, q]) => <h2 key={n}><span>{n}</span><i /><span>{q}</span></h2>) : <p>No open orders.</p>}
      <p><a href="/orders?status=new">Pending orders: {fresh.count}</a></p>
      <p>Completed sales, last 7 days: {peso(sales.data.reduce((n, o) => n + o.total_centavos, 0))}</p>
      <form action={logout}><button className="quiet"><I n="out" />Log out</button></form>
    </main>
  );
}
