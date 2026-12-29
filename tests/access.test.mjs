import test from "node:test";
import assert from "node:assert/strict";
const base = process.env.BASE_URL ?? "http://localhost:3001";
const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;

for (const path of ["/", "/orders/123", "/settings"])
  test(`signed out ${path} goes to login`, async () => {
    const res = await fetch(base + path, { redirect: "manual" });
    assert.equal(res.status, 307);
    assert.match(res.headers.get("location"), /\/login$/);
  });

for (const table of ["orders", "order_items", "settings", "login_attempts"])
  test(`public key cannot read ${table}`, { skip: !SUPABASE_URL }, async () => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, { headers: { apikey: SUPABASE_ANON_KEY } });
    assert.ok([401, 403].includes(res.status), `got ${res.status}`);
  });
