import { createClient } from "@supabase/supabase-js";
const { SUPABASE_URL, SUPABASE_SECRET_KEY, OWNER_EMAIL, OWNER_PASSWORD } = process.env;
if (!OWNER_EMAIL || (OWNER_PASSWORD ?? "").length < 12) throw new Error("Set OWNER_EMAIL and an OWNER_PASSWORD of 12+ characters");
const sb = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.createUser({ email: OWNER_EMAIL, password: OWNER_PASSWORD, email_confirm: true });
if (error) throw error;
console.log(`OWNER_USER_ID=${data.user.id}`);
