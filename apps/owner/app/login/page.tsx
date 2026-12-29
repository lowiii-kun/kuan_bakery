"use client";
import I from "@/components/Icon";
import { useActionState, useState } from "react";
import { login } from "./actions";

export default function Login() {
  const [error, action, busy] = useActionState(login, "");
  const [show, setShow] = useState(false);
  return (
    <main>
      <h1>Owner sign in</h1>
      <form action={action}>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password
          <span className="row">
            <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required />
            <button type="button" className="quiet" aria-pressed={show} aria-label="Show password" onClick={() => setShow(!show)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>{show && <path d="M4 20 20 4"/>}</svg>
            </button>
          </span>
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}><I n="arrow" />{busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}
