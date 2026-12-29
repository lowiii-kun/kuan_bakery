import Link from "next/link";
export default function Nav({ msg }: { msg?: string }) {
  return (
    <>
      <nav className="noprint"><Link href="/">Today</Link><Link href="/orders">Orders</Link><Link href="/products">Products</Link><Link href="/settings">Settings</Link></nav>
      {msg && <p role="status">{msg.slice(0, 200)}</p>}
    </>
  );
}
