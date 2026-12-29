import I from "@/components/Icon";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { peso } from "@/lib/util";
import Nav from "@/components/Nav";
import Photo from "@/components/Photo";
import { removeProduct, saveProduct } from "../actions";

const STATUS: Record<string, string> = { available: "Available", preorder: "Pre-order", sold_out: "Sold out", hidden: "Hidden" };

function Fields({ p }: { p?: any }) {
  return (
    <form action={saveProduct}>
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <label>Name<input name="name" defaultValue={p?.name} required /></label>
      <label>Price in pesos<input name="price" type="number" min="0" step="0.01" defaultValue={p ? p.price_centavos / 100 : ""} required /></label>
      <label>Description and allergens<input name="description" defaultValue={p?.description ?? ""} /></label>
      <label>Show as<select name="status" defaultValue={p?.status ?? "available"}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <Photo name="photo" label={p?.photo_path ? "Replace photo" : "Photo"} />
      <button><I n="check" />Save product</button>
    </form>
  );
}

export default async function Products({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  await requireOwner();
  const { data, error } = await db().from("products").select("*").order("name");
  return (
    <main>
      <Nav msg={(await searchParams).msg} />
      <h1>Products</h1>
      <details><summary>Add a product</summary><Fields /></details>
      {data?.length === 0 && <p>No products yet.</p>}
      {error ? <p role="alert">Could not load products.</p> : data.map((p) => (
        <details key={p.id}><summary>{p.name}, {peso(p.price_centavos)} ({STATUS[p.status]})</summary><Fields p={p} />
          <details><summary>Remove this product</summary><form action={removeProduct}><input type="hidden" name="id" value={p.id} /><button><I n="trash" />Yes, remove {p.name}</button></form></details>
        </details>
      ))}
    </main>
  );
}
