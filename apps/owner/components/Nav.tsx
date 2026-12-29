import Link from "next/link";
import I from "./Icon";
export default function Nav({ msg }: { msg?: string }) {
  return (
    <>
      <nav className="noprint"><Link href="/"><I n="home" />Today</Link><Link href="/orders"><I n="list" />Orders</Link><Link href="/products"><I n="loaf" />Products</Link><Link href="/settings"><I n="gear" />Settings</Link></nav>
      {msg && <p role="status">{msg.slice(0, 200)}</p>}
    </>
  );
}
