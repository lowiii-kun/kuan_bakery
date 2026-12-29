import I from "@/components/Icon";
import { requireOwner } from "@/lib/auth";
import { db } from "@/lib/supabase";
import { GROUPS } from "@/lib/settings";
import Nav from "@/components/Nav";
import Photo from "@/components/Photo";
import { changeEmail, changePassword, saveSettings, testEmail } from "../actions";
import { logout } from "../login/actions";

export default async function Settings({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const user = await requireOwner();
  const s = await db().from("settings").select("*").single();
  if (s.error) return <main><Nav /><p role="alert">Could not load settings.</p></main>;
  const d = s.data.data;
  const image = (name: string, label: string, saved?: string) => (
    <><Photo name={name} label={label} />{saved && <label className="row"><input type="checkbox" name={`remove_${name}`} /> Remove current image</label>}</>
  );
  const check = (name: string, label: string, on: boolean) => <label className="row"><input type="checkbox" name={name} defaultChecked={on} /> {label}</label>;
  return (
    <main>
      <Nav msg={(await searchParams).msg} />
      <h1>Settings</h1>
      <form action={saveSettings}>
        <label>Bakery name<input name="bakeryName" defaultValue={s.data.bakery_name} required /></label>
        {GROUPS.map(([title, fields]) => (
          <div key={title}>
            <h2>{title}</h2>
            {fields.map(([key, label]) => <label key={key}>{label}<input name={key} defaultValue={d[key] ?? ""} /></label>)}
            {title === "Customer site" && <>{image("logo", "Logo", d.logo)}{image("banner", "Banner photo", d.banner)}{check("deliveryOn", "Offer delivery", d.deliveryOn !== false)}{check("paused", "Pause ordering (closed or vacation)", !!d.paused)}</>}
            {title === "Payment" && <>{image("qr", "GCash QR code", d.gcashQr)}{check("cashOn", "Accept cash", d.cashOn !== false)}</>}
          </div>
        ))}
        <button><I n="check" />Save settings</button>
      </form>
      <form action={testEmail}><button className="quiet"><I n="mail" />Send test email (save first)</button></form>
      <h2>Owner sign in</h2>
      <form action={changeEmail}>
        <label>New sign-in email<input type="email" name="email" defaultValue={user.email} required /></label>
        <label>Current password<input type="password" name="current" autoComplete="current-password" required /></label>
        <button><I n="mail" />Change email</button>
      </form>
      <form action={changePassword}>
        <label>Current password<input type="password" name="current" autoComplete="current-password" required /></label>
        <label>New password (12 or more characters)<input type="password" name="next" autoComplete="new-password" minLength={12} required /></label>
        <button><I n="check" />Change password</button>
      </form>
      <form action={logout}><button className="quiet"><I n="out" />Log out</button></form>
    </main>
  );
}
