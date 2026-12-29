import { notFound } from "next/navigation";
import { db, peso } from "@/lib/db";
import Actions from "./Actions";
export const metadata = { robots: { index: false }, referrer: "no-referrer" };

export default async function Order({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { data: o } = await db().from("orders").select("*, order_items(*)").eq("tracking_token", token).maybeSingle();
  if (!o) notFound();
  const thanks = (await db().from("settings").select("data").single()).data?.data.thanks;
  const state = o.status === "cancelled" ? "Cancelled" : o.status === "completed" ? `Ready for ${o.fulfillment === "delivery" ? "delivery" : "pick-up"}` : "Order received";
  return (
    <main>
      <h1>Receipt {o.code}</h1>
      <p>Payment: {o.payment_status}.</p>
      <p className="ticket" role="status"><b>{state}</b></p>
      <p>{o.fulfillment === "delivery" ? "Delivery" : "Pick-up"}</p>
      <p>{o.customer_name}, {o.mobile}, {o.address}</p>
      <div className="ticket">
        {o.order_items.map((i: any) => <h2 key={i.id}><span>{i.qty} x {i.product_name}</span><i /><span>{peso(i.qty * i.unit_price_centavos)}</span></h2>)}
        <h2><span>Total</span><i /><span>{peso(o.total_centavos)}</span></h2>
      </div>
      <p>Save this page’s link to check your order.</p>
      {thanks && <p>{thanks}</p>}
      <p className="noprint"><a href="/#contact">Contact us</a></p>
      <Actions code={o.code} />
    </main>
  );
}
