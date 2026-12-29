import { db } from "@/lib/db";
import Shop from "./Shop";
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { data } = await db().from("settings").select("bakery_name").single();
  return { title: data?.bakery_name ?? "Order" };
}

export default async function Home() {
  const [s, p] = await Promise.all([
    db().from("settings").select("bakery_name, data").single(),
    db().from("products").select("id, name, description, price_centavos, status, photo_path").neq("status", "hidden").order("name"),
  ]);
  if (s.error || p.error) return <main><p>The menu could not load. Please refresh.</p></main>;
  const d = s.data.data;
  for (const k of ["logo", "banner"]) if (d[k]) d[`${k}Url`] = db().storage.from("public-media").getPublicUrl(d[k]).data.publicUrl;
  const qr = d.gcashQr ? db().storage.from("public-media").getPublicUrl(d.gcashQr).data.publicUrl : "";
  return <Shop name={s.data.bakery_name} s={d} qr={qr} products={p.data.map((x) => ({ ...x, photo: x.photo_path ? db().storage.from("public-media").getPublicUrl(x.photo_path).data.publicUrl : "" }))} />;
}
