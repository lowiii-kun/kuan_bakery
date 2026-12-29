// One small daily query so a quiet free Supabase project is less likely to be paused.
export default async () => {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/settings?select=id`, { headers: { apikey: process.env.SUPABASE_SECRET_KEY } });
  if (!res.ok) throw new Error(`keepalive failed: ${res.status}`);
};
export const config = { schedule: "@daily" };
