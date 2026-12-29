import I from "@/components/Icon";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { peso } from "@/lib/util";
import { LABEL } from "@/lib/status";
import Nav from "@/components/Nav";
import Print from "@/components/Print";
import { resend, updateOrder } from "../../actions";

export default async function Order({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  await requireOwner();
  const { id } = await params;
  const { data: o } = await db().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const proof = o.proof_path ? (await db().storage.from("private-uploads").createSignedUrl(o.proof_path, 120)).data?.signedUrl : null;
  const hidden = <input type="hidden" name="id" value={o.id} />;
  const open = o.status !== "completed" && o.status !== "cancelled";
  return (
    <main>
      <Nav msg={(await searchParams).msg} />
      <h1>{o.code}: {LABEL[o.status]}</h1>
      <p>{o.customer_name}, <a href={`tel:${o.mobile}`}>{o.mobile}</a> {o.email}</p>
      <p>{o.fulfillment === "delivery" ? "Delivery" : "Pick-up"}<br />{o.address}</p>
      <div className="ticket">
        {o.order_items.map((i: any) => <h2 key={i.id}><span>{i.qty} x {i.product_name}{i.note ? ` (${i.note})` : ""}</span><i /><span>{peso(i.qty * i.unit_price_centavos)}</span></h2>)}
        <h2><span>Total</span><i /><span>{peso(o.total_centavos)}</span></h2>
      </div>
      <p>{o.payment_method === "gcash" ? `GCash ref ${o.gcash_ref}` : "Cash"}. Payment {o.payment_status}. {proof && <a href={proof} target="_blank" rel="noreferrer">View screenshot</a>}</p>
      <p className="noprint">Order email: {o.email_status ?? "not sent"}</p>
      <div className="noprint">
        {open && <form action={updateOrder}>{hidden}<input type="hidden" name="to" value="completed" /><button><I n="check" />Complete</button></form>}
        {open && <details><summary>Cancel</summary>
          <form action={updateOrder}>{hidden}<input type="hidden" name="to" value="cancelled" /><label>Reason (optional, for your records)<input name="reason" /></label><button><I n="x" />Yes, cancel this order</button></form>
        </details>}
        <form action={updateOrder} className="row">{hidden}
          <button className="quiet" name="pay" value="paid"><I n="check" />Mark paid</button>
          {o.payment_method === "gcash" && <><button className="quiet" name="pay" value="unpaid"><I n="back" />Mark unpaid</button><button className="quiet" name="pay" value="refunded"><I n="cash" />Mark refunded</button></>}
        </form>
        <form action={updateOrder}>{hidden}<label>Private note<input name="note" defaultValue={o.owner_note ?? ""} /></label><button className="quiet"><I n="check" />Save note</button></form>
      </div>
      <form action={resend} className="noprint">{hidden}<button className="quiet"><I n="mail" />Resend receipt email</button></form>
      <Print />
    </main>
  );
}
