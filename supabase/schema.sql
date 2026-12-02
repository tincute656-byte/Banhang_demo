-- XUAN TIN storefront: run once in Supabase SQL Editor.
-- Demo rows are visible in the catalog but cannot be purchased as real orders.
begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.valid_stock_by_size(p_stock jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.jsonb_typeof(p_stock) = 'object'
    and not exists (
      select 1 from pg_catalog.jsonb_each(p_stock) as kv
      where pg_catalog.jsonb_typeof(kv.value) <> 'number'
         or (kv.value #>> '{}') !~ '^(0|[1-9][0-9]*)$'
    );
$$;

create sequence if not exists public.order_code_seq;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9-]{2,32}$'),
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('T-SHIRTS', 'WAFFLE', 'HOODIES', 'PANTS', 'DENIM')),
  price numeric(12, 0) not null check (price >= 0),
  sizes text[] not null default '{}',
  stock_by_size jsonb not null default '{}'::jsonb check (private.valid_stock_by_size(stock_by_size)),
  colors jsonb not null default '[{"name":"Ink","hex":"#191a18"}]'::jsonb check (jsonb_typeof(colors) = 'array'),
  image_url text,
  description text not null default '',
  art text not null default 'tee' check (art in ('tee', 'shirt', 'trouser', 'hoodie')),
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conrelid = 'public.products'::regclass and conname = 'products_stock_by_size_valid'
  ) then
    alter table public.products add constraint products_stock_by_size_valid
      check (private.valid_stock_by_size(stock_by_size));
  end if;
end;
$$;

create index if not exists products_active_category_created_idx
  on public.products (is_active, category, created_at desc);

create table if not exists public.customers (
  id uuid primary key references auth.users(id) on delete cascade,
  phone_number text not null unique
    check (phone_number ~ '^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])[0-9]{7}$'),
  full_name text not null default '' check (char_length(full_name) <= 120),
  default_address text not null default '' check (char_length(default_address) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique check (order_code ~ '^XT-[0-9]{4}-[0-9]{4,}$'),
  customer_id uuid not null references auth.users(id) on delete restrict,
  customer_phone text not null
    check (customer_phone ~ '^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])[0-9]{7}$'),
  customer_name text not null check (char_length(customer_name) between 1 and 120),
  shipping_address text not null check (char_length(shipping_address) between 5 and 500),
  note text check (note is null or char_length(note) <= 500),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 50),
  total_amount numeric(14, 0) not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('COD', 'BANK_TRANSFER')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipping', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_customer_created_idx
  on public.orders (customer_id, created_at desc);
create index if not exists orders_status_created_idx
  on public.orders (status, created_at desc);

create or replace function private.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.store_admins a
    where a.user_id = (select auth.uid())
  );
$$;
revoke all on function private.is_store_admin() from public, anon;
grant execute on function private.is_store_admin() to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function private.set_updated_at();
drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at before update on public.customers
  for each row execute function private.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
  for each row execute function private.set_updated_at();

alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.store_admins enable row level security;
alter table public.orders enable row level security;

revoke all on table public.products, public.customers, public.store_admins, public.orders from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;
grant select, insert, update on table public.customers to authenticated;
grant select on table public.store_admins to authenticated;
grant select on table public.orders to authenticated;

drop policy if exists "public reads active products" on public.products;
create policy "public reads active products" on public.products
  for select to anon, authenticated using (is_active = true);
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

drop policy if exists "customers read own profile" on public.customers;
create policy "customers read own profile" on public.customers
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "admins read customer profiles" on public.customers;
create policy "admins read customer profiles" on public.customers
  for select to authenticated using ((select private.is_store_admin()));
drop policy if exists "customers create own profile" on public.customers;
create policy "customers create own profile" on public.customers
  for insert to authenticated
  with check (
    id = (select auth.uid())
    and phone_number = case
      when (select auth.jwt() ->> 'phone') like '+84%' then '0' || substr((select auth.jwt() ->> 'phone'), 4)
      else (select auth.jwt() ->> 'phone')
    end
  );
drop policy if exists "customers update own profile" on public.customers;
create policy "customers update own profile" on public.customers
  for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and phone_number = case
      when (select auth.jwt() ->> 'phone') like '+84%' then '0' || substr((select auth.jwt() ->> 'phone'), 4)
      else (select auth.jwt() ->> 'phone')
    end
  );
drop policy if exists "admins manage customer profiles" on public.customers;
create policy "admins manage customer profiles" on public.customers
  for all to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

drop policy if exists "users check their own admin access" on public.store_admins;
create policy "users check their own admin access" on public.store_admins
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "admins read admin roster" on public.store_admins;
create policy "admins read admin roster" on public.store_admins
  for select to authenticated using ((select private.is_store_admin()));

drop policy if exists "customers read their own orders" on public.orders;
create policy "customers read their own orders" on public.orders
  for select to authenticated using (customer_id = (select auth.uid()));
drop policy if exists "admins read all orders" on public.orders;
create policy "admins read all orders" on public.orders
  for select to authenticated using ((select private.is_store_admin()));

drop function if exists public.place_order(text, text, text, text, jsonb, text);

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_shipping_address text,
  p_payment_method text,
  p_items jsonb,
  p_note text default null,
  p_order_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_auth_phone text;
  v_item jsonb;
  v_product public.products%rowtype;
  v_product_id uuid;
  v_size text;
  v_color text;
  v_quantity integer;
  v_stock integer;
  v_total numeric(14, 0) := 0;
  v_order_items jsonb := '[]'::jsonb;
  v_order_id uuid;
  v_order_code text;
  v_order_sequence bigint;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;
  if char_length(trim(coalesce(p_customer_name, ''))) not between 1 and 120 then
    raise exception 'INVALID_CUSTOMER_NAME' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_shipping_address, ''))) not between 5 and 500 then
    raise exception 'INVALID_SHIPPING_ADDRESS' using errcode = '22023';
  end if;
  if coalesce(p_customer_phone, '') !~ '^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])[0-9]{7}$' then
    raise exception 'INVALID_VIETNAMESE_PHONE' using errcode = '22023';
  end if;
  if coalesce(p_payment_method, '') not in ('COD', 'BANK_TRANSFER') then
    raise exception 'INVALID_PAYMENT_METHOD' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'INVALID_ORDER_ITEMS' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'INVALID_ORDER_ITEMS' using errcode = '22023';
  end if;
  if p_note is not null and char_length(p_note) > 500 then
    raise exception 'NOTE_TOO_LONG' using errcode = '22023';
  end if;

  v_auth_phone := case
    when (select auth.jwt() ->> 'phone') like '+84%' then '0' || substr((select auth.jwt() ->> 'phone'), 4)
    else (select auth.jwt() ->> 'phone')
  end;
  if coalesce(v_auth_phone, '') !~ '^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])[0-9]{7}$' then
    raise exception 'VERIFIED_VIETNAMESE_PHONE_REQUIRED' using errcode = '42501';
  end if;
  if p_customer_phone <> v_auth_phone then
    raise exception 'PHONE_MUST_MATCH_VERIFIED_ACCOUNT' using errcode = '42501';
  end if;

  insert into public.customers (id, phone_number, full_name, default_address)
  values (v_user_id, v_auth_phone, trim(p_customer_name), trim(p_shipping_address))
  on conflict (id) do update
    set full_name = excluded.full_name,
        default_address = excluded.default_address;

  for v_item in
    select value from pg_catalog.jsonb_array_elements(p_items) as item(value)
  loop
    if jsonb_typeof(v_item) <> 'object'
       or coalesce(v_item ->> 'product_id', '') !~* '^[0-9a-f-]{36}$'
       or coalesce(v_item ->> 'quantity', '') !~ '^[1-9][0-9]{0,1}$' then
      raise exception 'INVALID_ORDER_ITEM' using errcode = '22023';
    end if;

    v_product_id := (v_item ->> 'product_id')::uuid;
    v_size := trim(coalesce(v_item ->> 'size', ''));
    v_color := trim(coalesce(v_item ->> 'color_name', ''));
    v_quantity := (v_item ->> 'quantity')::integer;

    select * into v_product
    from public.products p
    where p.id = v_product_id and p.is_active = true
    for update;
    if not found then
      raise exception 'PRODUCT_UNAVAILABLE' using errcode = 'P0002';
    end if;
    if v_product.is_demo then
      raise exception 'DEMO_PRODUCT_CANNOT_BE_PURCHASED' using errcode = '22023';
    end if;
    if not (v_size = any(v_product.sizes)) then
      raise exception 'INVALID_PRODUCT_SIZE' using errcode = '22023';
    end if;
    if pg_catalog.jsonb_array_length(v_product.colors) > 0 and not exists (
      select 1 from pg_catalog.jsonb_array_elements(v_product.colors) as color(value)
      where color.value ->> 'name' = v_color
    ) then
      raise exception 'INVALID_PRODUCT_COLOR' using errcode = '22023';
    end if;

    v_stock := coalesce((v_product.stock_by_size ->> v_size)::integer, 0);
    if v_stock < v_quantity then
      raise exception 'INSUFFICIENT_STOCK' using errcode = '22023';
    end if;

    update public.products
    set stock_by_size = pg_catalog.jsonb_set(
      v_product.stock_by_size,
      array[v_size],
      pg_catalog.to_jsonb(v_stock - v_quantity),
      true
    )
    where id = v_product.id;

    v_total := v_total + (v_product.price * v_quantity);
    v_order_items := v_order_items || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'product_id', v_product.id,
        'code', v_product.code,
        'name', v_product.name,
        'category', v_product.category,
        'size', v_size,
        'color', v_color,
        'quantity', v_quantity,
        'unit_price', v_product.price,
        'image_url', v_product.image_url
      )
    );
  end loop;

  if p_order_code is not null then
    if p_order_code !~ ('^XT-' || to_char(now(), 'YYYY') || '-[0-9]{6}$') then
      raise exception 'INVALID_ORDER_CODE' using errcode = '22023';
    end if;
    v_order_code := p_order_code;
  else
    v_order_sequence := nextval('public.order_code_seq');
    v_order_code := 'XT-' || to_char(now(), 'YYYY') || '-' || lpad(v_order_sequence::text, greatest(4, pg_catalog.length(v_order_sequence::text)), '0');
  end if;
  insert into public.orders (
    order_code, customer_id, customer_phone, customer_name, shipping_address,
    note, items, total_amount, payment_method
  ) values (
    v_order_code, v_user_id, p_customer_phone, trim(p_customer_name), trim(p_shipping_address),
    nullif(trim(coalesce(p_note, '')), ''), v_order_items, v_total, p_payment_method
  ) returning id into v_order_id;

  return pg_catalog.jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'status', 'pending',
    'total_amount', v_total,
    'items', v_order_items
  );
end;
$$;
revoke all on function public.place_order(text, text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.place_order(text, text, text, text, jsonb, text, text) to authenticated;

create or replace function public.admin_update_order_status(p_order_id uuid, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
begin
  if not (select private.is_store_admin()) then
    raise exception 'ADMIN_REQUIRED' using errcode = '42501';
  end if;
  if p_status not in ('pending', 'confirmed', 'shipping', 'completed', 'cancelled') then
    raise exception 'INVALID_ORDER_STATUS' using errcode = '22023';
  end if;
  update public.orders set status = p_status where id = p_order_id returning * into v_order;
  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0002';
  end if;
  return pg_catalog.jsonb_build_object('id', v_order.id, 'order_code', v_order.order_code, 'status', v_order.status);
end;
$$;
revoke all on function public.admin_update_order_status(uuid, text) from public, anon;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated;

-- Customer images are public to view; only an authenticated store admin can upload/change/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and (select private.is_store_admin()));
drop policy if exists "admins update product images" on storage.objects;
create policy "admins update product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select private.is_store_admin()))
  with check (bucket_id = 'product-images' and (select private.is_store_admin()));
drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and (select private.is_store_admin()));

do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_catalog.pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
     ) then
    execute 'alter publication supabase_realtime add table public.orders';
  end if;
end;
$$;

-- These example products intentionally have no real stock and are not orderable.
insert into public.products
  (id, code, name, category, price, sizes, stock_by_size, colors, image_url, description, art, is_active, is_demo)
values
  ('00000000-0000-4000-8000-000000000001', 'XT-01', 'Relaxed Tee', 'T-SHIRTS', 420000, array['S','M','L','XL'], '{}'::jsonb, '[{"name":"Ink","hex":"#191a18"},{"name":"Chalk","hex":"#e5e0d6"},{"name":"Stone","hex":"#77746c"}]'::jsonb, null, 'Sản phẩm minh họa. Tên, ảnh, giá và tồn kho chưa phải thông tin bán thật.', 'tee', true, true),
  ('00000000-0000-4000-8000-000000000002', 'XT-02', 'Boxy Studio Shirt', 'WAFFLE', 590000, array['S','M','L','XL'], '{}'::jsonb, '[{"name":"Cloud","hex":"#dedbd2"},{"name":"Ink","hex":"#222321"},{"name":"Dust","hex":"#a38e81"}]'::jsonb, null, 'Sản phẩm minh họa. Tên, ảnh, giá và tồn kho chưa phải thông tin bán thật.', 'shirt', true, true),
  ('00000000-0000-4000-8000-000000000003', 'XT-03', 'Wide Routine Trouser', 'PANTS', 720000, array['S','M','L','XL'], '{}'::jsonb, '[{"name":"Graphite","hex":"#42433f"},{"name":"Moss","hex":"#74766c"},{"name":"Ink","hex":"#191a18"}]'::jsonb, null, 'Sản phẩm minh họa. Tên, ảnh, giá và tồn kho chưa phải thông tin bán thật.', 'trouser', true, true),
  ('00000000-0000-4000-8000-000000000004', 'XT-04', 'After Hours Hoodie', 'HOODIES', 890000, array['S','M','L','XL'], '{}'::jsonb, '[{"name":"Night","hex":"#242624"},{"name":"Ash","hex":"#a7a39a"},{"name":"Bordeaux","hex":"#603d3e"}]'::jsonb, null, 'Sản phẩm minh họa. Tên, ảnh, giá và tồn kho chưa phải thông tin bán thật.', 'hoodie', true, true),
  ('00000000-0000-4000-8000-000000000005', 'XT-05', 'Straight Denim Jean', 'DENIM', 790000, array['S','M','L','XL'], '{}'::jsonb, '[{"name":"Washed Blue","hex":"#657887"},{"name":"Ink","hex":"#242a31"}]'::jsonb, null, 'Sản phẩm minh họa. Tên, ảnh, giá và tồn kho chưa phải thông tin bán thật.', 'trouser', true, true)
on conflict (code) do nothing;

commit;
