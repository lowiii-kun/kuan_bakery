"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrder } from "./actions";

const peso = (c: number) => "₱" + (c / 100).toLocaleString("en-PH", { minimumFractionDigits: 2 });

async function shrink(file: File) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1400 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * k; c.height = img.height * k;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/jpeg", 0.75));
}

export default function Shop({ name, s, qr, products }: any) {
  const router = useRouter();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [solo, setSolo] = useState("");
  const [step, setStep] = useState<"menu" | "pay">("menu");
  const [me, setMe] = useState({ name: "", address: "", mobile: "", email: "" });
  const [way, setWay] = useState("pickup");
  const [pay, setPay] = useState(s.cashOn === false ? "gcash" : "cash");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("name");
  const dialog = useRef<HTMLDialogElement>(null);

  const chosen: [string, number][] = solo ? [[solo, 1]] : Object.entries(cart).filter(([, q]) => q > 0);
  const find = (id: string) => products.find((p: any) => p.id === id);
  const total = chosen.reduce((n, [id, q]) => n + find(id).price_centavos * q, 0);
  const add = (id: string, n: number) => setCart((c) => ({ ...c, [id]: Math.min(50, Math.max(0, (c[id] ?? 0) + n)) }));
  const open = (id = "") => { setSolo(id); dialog.current?.showModal(); };

  const list = products.filter((p: any) => p.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a: any, b: any) => sort === "name" ? a.name.localeCompare(b.name) : sort === "low" ? a.price_centavos - b.price_centavos : b.price_centavos - a.price_centavos);

  async function confirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const form = new FormData(e.currentTarget);
      Object.entries(me).forEach(([k, v]) => form.set(k, v));
      const file = form.get("proof");
      if (file instanceof File && file.size) form.set("proof", await shrink(file), "proof.jpg");
      key.current ||= crypto.randomUUID();
      form.set("key", key.current);
      form.set("items", JSON.stringify(chosen.map(([product, qty]) => ({ product, qty, note: notes[product] }))));
      const res = await placeOrder(form);
      if (res.token) return router.push(`/order/${res.token}`);
      setError(res.error!);
    } catch { setError("Order could not be sent. Check your connection and try again."); }
    setBusy(false);
  }

  const reach = s.ownerPhone || s.ownerEmail || s.facebook?.startsWith("https://");

  return (
    <main>
      {reach && <p><a href="#contact">Contact us</a></p>}
      {s.logoUrl && <img src={s.logoUrl} alt="" width="72" />}
      <h1>{name}</h1>
      {s.tagline && <p>{s.tagline}</p>}
      {s.bannerUrl && <img src={s.bannerUrl} alt="" style={{ width: "100%", borderRadius: 6 }} />}
      {s.heading && <h2>{s.heading}</h2>}
      {s.subheading && <p>{s.subheading}</p>}
      {s.announcement && <p className="ticket">{s.announcement}</p>}
      {s.about && <p>{s.about}</p>}
      {s.paused && <p role="alert">{s.closedNotice || "We are not taking orders right now."}</p>}

      {step === "menu" && <>
        {products.length > 0 && <div className="row"><input type="search" placeholder="Search the menu" aria-label="Search the menu" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Name</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></div>}
        {!list.length && <p>{products.length ? "Nothing matches your search." : "The menu is being prepared."}</p>}
        {list.map((p: any) => (
          <section key={p.id}>
            <h2><span>{p.name}</span><i /><span>{peso(p.price_centavos)}</span></h2>
            {p.photo && <img src={p.photo} alt={p.name} loading="lazy" style={{ width: "100%", borderRadius: 6 }} />}
            <p>{p.description}</p>
            {p.status === "sold_out" || s.paused ? <p>{s.paused ? "Ordering is paused" : "Sold out"}</p> : (
              <div className="row">
                {cart[p.id] ? <><button className="quiet" aria-label="One less" onClick={() => add(p.id, -1)}>-</button><b>{cart[p.id]}</b><button className="quiet" aria-label="One more" onClick={() => add(p.id, 1)}>+</button></>
                  : <button onClick={() => add(p.id, 1)}>Add to cart</button>}
                <button className="quiet" onClick={() => open(p.id)}>Order now</button>
              </div>
            )}
          </section>
        ))}
        {Object.values(cart).some(Boolean) && !s.paused && <button className="bar" onClick={() => open()}>Proceed to order</button>}
      </>}

      <dialog ref={dialog}>
        <form onSubmit={(e) => { e.preventDefault(); dialog.current?.close(); setStep("pay"); }}>
          <label>Full name<input required value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></label>
          <label>Address<input required value={me.address} onChange={(e) => setMe({ ...me, address: e.target.value })} /></label>
          <label>Mobile number<input required type="tel" value={me.mobile} onChange={(e) => setMe({ ...me, mobile: e.target.value })} /></label>
          <label>Email (optional, to receive a copy of your order)<input type="email" value={me.email} onChange={(e) => setMe({ ...me, email: e.target.value })} /></label>
          <div className="row"><button>Continue</button><button type="button" className="quiet" onClick={() => dialog.current?.close()}>Back</button></div>
        </form>
      </dialog>

      {step === "pay" && <form onSubmit={confirm}>
        <label>Receive by<select name="fulfillment" value={way} onChange={(e) => setWay(e.target.value)}><option value="pickup">Pick-up</option>{s.deliveryOn !== false && <option value="delivery">Delivery</option>}</select></label>
        <p>{way === "pickup" ? `Pick up at ${s.pickupAddress}` : `Deliver to ${me.address}. Include a landmark in your address.`}</p>
        <label>Payment<select name="payment" value={pay} onChange={(e) => setPay(e.target.value)}>
          {s.cashOn !== false && <option value="cash">{way === "pickup" ? "Cash on pick-up" : "Cash on delivery"}</option>}
          {s.gcashNumber && <option value="gcash">GCash</option>}
        </select></label>
        {pay === "gcash" && <>
          {qr && <p><img src={qr} alt="GCash QR code" width="220" /><br /><a href={`${qr}?download=gcash-qr`}>Save QR code</a></p>}
          <p>Send {peso(total)} to {s.gcashName}, {s.gcashNumber} <button type="button" className="quiet" onClick={() => navigator.clipboard.writeText(s.gcashNumber)}>Copy number</button></p>
          {s.gcashNote && <p>{s.gcashNote}</p>}
          <label>GCash reference number<input name="ref" required /></label>
          <label>Screenshot (optional)<input type="file" name="proof" accept="image/*" /></label>
        </>}
        <input name="website" tabIndex={-1} autoComplete="off" hidden />
        <div className="ticket">
          {chosen.map(([id, q]) => <div key={id}><h2><span>{q} x {find(id).name}</span><i /><span>{peso(q * find(id).price_centavos)}</span></h2><input placeholder="Note, e.g. no nuts" aria-label={`Note for ${find(id).name}`} maxLength={200} value={notes[id] ?? ""} onChange={(e) => setNotes({ ...notes, [id]: e.target.value })} /></div>)}
          <h2><span>Total</span><i /><span>{peso(total)}</span></h2>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="row"><button disabled={busy}>{busy ? "Sending" : "Confirm order"}</button><button type="button" className="quiet" onClick={() => setStep("menu")}>Back to menu</button></div>
      </form>}
      <footer>
        {s.hours && <p>{s.hours}</p>}
        <p>{s.pickupAddress}</p>
        {reach && <div id="contact">
          <h2>Contact us</h2>
          {s.ownerName && <p>{s.ownerName}</p>}
          {s.ownerPhone && <p>{s.ownerPhone}: <a href={`tel:${s.ownerPhone}`}>Call</a> or <a href={`sms:${s.ownerPhone}`}>Text</a></p>}
          {s.ownerEmail && <p><a href={`mailto:${s.ownerEmail}`}>{s.ownerEmail}</a></p>}
          {s.facebook?.startsWith("https://") && <p><a href={s.facebook}>Chat on Facebook</a></p>}
        </div>}
        <p><a href="/track">Track my order</a></p>
      </footer>
    </main>
  );
}
