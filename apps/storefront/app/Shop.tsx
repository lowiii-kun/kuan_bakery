"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrder } from "./actions";
import I from "./Icon";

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
  const [soloQty, setSoloQty] = useState(1);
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

  const chosen: [string, number][] = solo ? [[solo, soloQty]] : Object.entries(cart).filter(([, q]) => q > 0);
  const find = (id: string) => products.find((p: any) => p.id === id);
  const total = chosen.reduce((n, [id, q]) => n + find(id).price_centavos * q, 0);
  const add = (id: string, n: number) => setCart((c) => ({ ...c, [id]: Math.min(50, Math.max(0, (c[id] ?? 0) + n)) }));
  const open = (id = "") => { setSolo(id); setSoloQty(1); dialog.current?.showModal(); };

  const change = (id: string, n: number) => solo ? setSoloQty((v) => Math.min(50, Math.max(1, v + n))) : setCart((c) => ({ ...c, [id]: Math.min(50, Math.max(1, c[id] + n)) }));
  const remove = (id: string) => { setCart((c) => ({ ...c, [id]: 0 })); if (chosen.length === 1) setStep("menu"); };
  const count = chosen.reduce((n, [, v]) => n + v, 0);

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

  const stepper = (label: string, qty: number, step: (n: number) => void) => (
    <span className="qty">
      <button type="button" className="quiet" aria-label={`One less ${label}`} onClick={() => step(-1)}><I n="minus" /></button>
      <b>{qty}</b>
      <button type="button" className="quiet" aria-label={`One more ${label}`} onClick={() => step(1)}><I n="plus" /></button>
    </span>
  );
  const choice = (name: string, value: string, now: string, set: (v: string) => void, icon: "basket" | "pin" | "cash" | "mobile", label: string) => (
    <label className="choice"><input type="radio" name={name} value={value} checked={now === value} onChange={() => set(value)} /><I n={icon} />{label}</label>
  );

  return (
    <>
      <header className="band">
        <p className="butter">{s.paused ? s.closedNotice || "We are not taking orders right now." : s.hours || "Ready to accept orders anytime"}</p>
        {s.announcement && <p>{s.announcement}</p>}
      </header>
      <main>
        <div className="hero">
          {s.logoUrl ? <img src={s.logoUrl} alt="" width="84" /> : <I n="wheat" />}
          <h1>{name}</h1>
          {s.tagline && <p className="note">{s.tagline}</p>}
          {s.bannerUrl && <img src={s.bannerUrl} alt="" />}
          {s.heading && <h2 style={{ justifyContent: "center" }}>{s.heading}</h2>}
          {s.subheading && <p>{s.subheading}</p>}
          {s.about && <p>{s.about}</p>}
        </div>

        {step === "menu" && <>
          {products.length > 0 && <div className="row"><input type="search" placeholder="Search the menu" aria-label="Search the menu" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Name</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></div>}
          {!list.length && <p style={{ textAlign: "center" }}>{products.length ? "Nothing matches your search." : "The menu is being prepared."}</p>}
          {list.map((p: any) => (
            <section className="item" key={p.id}>
              {p.photo && <img src={p.photo} alt={p.name} loading="lazy" />}
              <h2><span>{p.name}</span><i /><span>{peso(p.price_centavos)}</span></h2>
              <p>{p.description}</p>
              {p.status === "sold_out" || s.paused ? <p>{s.paused ? "Ordering is paused" : "Sold out"}</p> : (
                <div className="row">
                  {cart[p.id] ? stepper(p.name, cart[p.id], (n) => add(p.id, n)) : <button onClick={() => add(p.id, 1)}><I n="basket" />Add to cart</button>}
                  <button className="quiet" onClick={() => open(p.id)}>Order now<I n="arrow" /></button>
                </div>
              )}
            </section>
          ))}
          {Object.values(cart).some(Boolean) && !s.paused && <button className="bar" onClick={() => open()}><I n="basket" />Proceed to order ({Object.values(cart).reduce((a, b) => a + b, 0)})</button>}
        </>}

        <dialog ref={dialog}>
          <form onSubmit={(e) => { e.preventDefault(); dialog.current?.close(); setStep("pay"); }}>
            <h2>Your details</h2>
            <label>Full name<input required value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></label>
            <label>Address<input required value={me.address} onChange={(e) => setMe({ ...me, address: e.target.value })} /></label>
            <label>Mobile number<input required type="tel" value={me.mobile} onChange={(e) => setMe({ ...me, mobile: e.target.value })} /></label>
            <label>Email (optional, to receive a copy of your order)<input type="email" value={me.email} onChange={(e) => setMe({ ...me, email: e.target.value })} /></label>
            <div className="row"><button>Continue<I n="arrow" /></button><button type="button" className="quiet" onClick={() => dialog.current?.close()}><I n="back" />Back</button></div>
          </form>
        </dialog>

        {step === "pay" && <form onSubmit={confirm}>
          <div className="ticket">
            <h2 style={{ justifyContent: "center" }}>Your order ({count})</h2>
            {chosen.map(([id, v]) => <div key={id}>
              <h2><span>{find(id).name}</span><i /><span>{peso(v * find(id).price_centavos)}</span></h2>
              <div className="row">{stepper(find(id).name, v, (n) => change(id, n))}{!solo && <button type="button" className="quiet" onClick={() => remove(id)}><I n="trash" />Remove</button>}</div>
              <input placeholder="Note, e.g. no nuts" aria-label={`Note for ${find(id).name}`} maxLength={200} value={notes[id] ?? ""} onChange={(e) => setNotes({ ...notes, [id]: e.target.value })} />
            </div>)}
            <h2><span>Total</span><i /><span>{peso(total)}</span></h2>
          </div>

          <fieldset>
            <legend>Pick-up or delivery</legend>
            <div className="choices">
              {choice("fulfillment", "pickup", way, setWay, "basket", "Pick-up")}
              {s.deliveryOn !== false && choice("fulfillment", "delivery", way, setWay, "pin", "Delivery")}
            </div>
            <p>{way === "pickup" ? `Pick up at ${s.pickupAddress}` : `Deliver to ${me.address}. Include a landmark in your address.`}</p>
          </fieldset>

          <fieldset>
            <legend>Payment</legend>
            <div className="choices">
              {s.cashOn !== false && choice("payment", "cash", pay, setPay, "cash", way === "pickup" ? "Cash on pick-up" : "Cash on delivery")}
              {s.gcashNumber && choice("payment", "gcash", pay, setPay, "mobile", "GCash")}
            </div>
            {pay === "gcash" && <>
              {qr && <p style={{ textAlign: "center" }}><img src={qr} alt="GCash QR code" width="220" /><br /><a className="btn" href={`${qr}?download=gcash-qr`}><I n="down" />Save QR code</a></p>}
              <p>Send {peso(total)} to {s.gcashName}, {s.gcashNumber}</p>
              <p><button type="button" className="quiet" onClick={() => navigator.clipboard.writeText(s.gcashNumber)}><I n="copy" />Copy number</button></p>
              {s.gcashNote && <p>{s.gcashNote}</p>}
              <label>GCash reference number<input name="ref" required /></label>
              <label>Screenshot (optional)<input type="file" name="proof" accept="image/*" /></label>
            </>}
          </fieldset>

          <input name="website" tabIndex={-1} autoComplete="off" hidden />
          {error && <p role="alert">{error}</p>}
          <div className="row"><button disabled={busy}><I n="check" />{busy ? "Sending" : "Confirm order"}</button><button type="button" className="quiet" onClick={() => setStep("menu")}><I n="back" />Back to menu</button></div>
        </form>}
      </main>

      <footer className="band" id="contact">
        <h2 style={{ justifyContent: "center" }}>Contact us</h2>
        {s.ownerName && <p>{s.ownerName}</p>}
        {s.ownerPhone && <p><a href={`tel:${s.ownerPhone}`}><I n="phone" />{s.ownerPhone}</a></p>}
        {s.ownerPhone && <p><a href={`sms:${s.ownerPhone}`}><I n="chat" />Send a text</a></p>}
        {s.ownerEmail && <p><a href={`mailto:${s.ownerEmail}`}><I n="mail" />{s.ownerEmail}</a></p>}
        {s.facebook?.startsWith("https://") && <p><a href={s.facebook}><I n="chat" />Chat on Facebook</a></p>}
        {s.pickupAddress && <p>{s.pickupAddress}</p>}
        <p><a className="butter" href="/track"><I n="pin" />Track my order</a></p>
      </footer>
    </>
  );
}
