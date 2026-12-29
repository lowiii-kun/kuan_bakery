# Bakery ordering, Phase 1: database, owner sign in, access tests

1. Create a Supabase project. In SQL Editor, run `supabase/schema.sql` once.
2. In Authentication settings, turn off new user sign-ups.
3. Copy `apps/owner/.env.example` to `apps/owner/.env.local` and fill it in.
4. `npm install`, then `npm run create-owner`. Put the printed ID in OWNER_USER_ID.
5. `npm run dev` and open http://localhost:3001
6. With the app running: `node --env-file=apps/owner/.env.local --test tests/access.test.mjs`

Netlify: base directory `apps/owner`, add the variables except OWNER_EMAIL and OWNER_PASSWORD.



## Customer ordering page (apps/storefront)
1. Run `supabase/002_storefront.sql` in SQL Editor.
2. Copy `apps/storefront/.env.example` to `.env.local` in the same folder. Make the Gmail app password in your Google account (needs 2-Step Verification).
3. `npm install`, then `npm run dev -w apps/storefront`, open http://localhost:3000
4. Sign in to the owner site and fill in Settings and Products. Add the Gmail values and STORE_URL to the owner site too.

Netlify: a second site with base directory `apps/storefront`; set SITE_URL to its address. Both sites get free netlify.app addresses.
