alter table orders add column email_status text;
update settings set data = '{"paused":false,"pickupAddress":"Edit me: pick-up address","gcashName":"","gcashNumber":"","gcashQr":""}';

create function place_order(p jsonb) returns uuid language plpgsql as $$
declare s jsonb; it jsonb; r record; v_id uuid; tok uuid; total int := 0; q int;
begin
  select tracking_token into tok from orders where idempotency_key = (p->>'key')::uuid;
  if found then return tok; end if;
  select data into s from settings where id = 1;
  if (s->>'paused')::boolean then raise exception 'shop_closed'; end if;
  if (select count(*) from orders where mobile = p->>'mobile' and created_at > now() - interval '1 hour') >= 5 then raise exception 'too_many'; end if;
  if p->>'payment' = 'cash' and not coalesce((s->>'cashOn')::boolean, true) then raise exception 'bad_payment'; end if;
  if p->>'payment' = 'gcash' and coalesce(s->>'gcashNumber','') = '' then raise exception 'bad_payment'; end if;
  if jsonb_array_length(p->'items') not between 1 and 30 then raise exception 'unavailable'; end if;
  if p->>'fulfillment' = 'delivery' and not coalesce((s->>'deliveryOn')::boolean, true) then raise exception 'unavailable'; end if;
  insert into orders (idempotency_key, customer_name, mobile, email, fulfillment, address, total_centavos, payment_method, payment_status, gcash_ref, proof_path)
  values ((p->>'key')::uuid, p->>'name', p->>'mobile', nullif(p->>'email',''), p->>'fulfillment', p->>'address', 0, p->>'payment',
    case when p->>'payment' = 'gcash' then 'pending' else 'unpaid' end, nullif(p->>'ref',''), nullif(p->>'proof',''))
  returning id, tracking_token into v_id, tok;
  for it in select * from jsonb_array_elements(p->'items') loop
    q := (it->>'qty')::int;
    select name, price_centavos into r from products where id = (it->>'product')::uuid and status in ('available','preorder');
    if not found or q is null or q not between 1 and 50 then raise exception 'unavailable'; end if;
    insert into order_items (order_id, product_name, unit_price_centavos, qty, note) values (v_id, r.name, r.price_centavos, q, left(it->>'note', 200));
    total := total + r.price_centavos * q;
  end loop;
  update orders set total_centavos = total, code = coalesce(nullif(s->>'prefix',''),'BK') || substr(code, 3) where id = v_id;
  return tok;
end $$;
revoke execute on function place_order(jsonb) from public, anon, authenticated;
grant execute on function place_order(jsonb) to service_role;
