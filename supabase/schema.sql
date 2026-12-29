create table settings (id int primary key default 1 check (id = 1), bakery_name text not null default 'My Bakery', data jsonb not null default '{}');
insert into settings default values;
create table products (id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null, category text, description text, price_centavos int not null check (price_centavos >= 0), photo_path text, status text not null default 'available' check (status in ('available','preorder','sold_out','hidden')), featured boolean not null default false);
create sequence order_number;
create table orders (id uuid primary key default gen_random_uuid(), code text unique not null default 'BK-' || to_char(now() at time zone 'Asia/Manila','YYYY') || '-' || lpad(nextval('order_number')::text,4,'0'), tracking_token uuid not null default gen_random_uuid(), idempotency_key uuid unique not null, created_at timestamptz not null default now(), customer_name text not null, mobile text not null, email text, fulfillment text not null check (fulfillment in ('delivery','pickup')), address text not null, total_centavos int not null, payment_method text not null check (payment_method in ('cash','gcash')), payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','refunded')), gcash_ref text, proof_path text, status text not null default 'new' check (status in ('new','confirmed','baking','ready','completed','cancelled')), owner_note text);
create table order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references orders on delete cascade, product_name text not null, variant_name text, unit_price_centavos int not null, qty int not null check (qty > 0), note text);
create table login_attempts (id bigint generated always as identity primary key, key text not null, at timestamptz not null default now());
create index on orders (status);
create index on login_attempts (key, at);

-- Lock everything: only server code holding the secret key gets in.
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on public.%I from anon, authenticated', t.tablename);
    execute format('grant select, insert, update, delete on public.%I to service_role', t.tablename);
  end loop;
end $$;
grant usage, select on all sequences in schema public to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('public-media','public-media',true,5242880,'{image/jpeg,image/png,image/webp}'),
 ('private-uploads','private-uploads',false,5242880,'{image/jpeg,image/png,image/webp}');
