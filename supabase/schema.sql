-- بلكونة — سكيما المطعم على Supabase
-- شغّل الملف ده مرة واحدة من SQL Editor في مشروع Supabase بتاع المطعم.

create extension if not exists pgcrypto;

-- ============ المنيو ============
create table if not exists public.menu_categories (
    id          text primary key,
    name        text not null,
    note        text not null default '',
    sort_order  int  not null default 0,
    created_at  timestamptz not null default now()
);

create table if not exists public.menu_items (
    id            text primary key,
    category_id   text not null references public.menu_categories(id) on delete restrict,
    name          text not null,
    description   text not null default '',
    price         numeric(10,2) not null check (price >= 0),
    photo         text,
    available     boolean not null default true,
    allergens     text[] not null default '{}',
    marker        text,
    popular_rank  int,
    sort_order    int not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);
create index if not exists menu_items_category_idx on public.menu_items (category_id, sort_order);

-- ============ الأوردرات ============
create table if not exists public.orders (
    id             uuid primary key default gen_random_uuid(),
    type           text not null check (type in ('dinein', 'pickup', 'delivery')),
    table_number   text,
    area           text,
    address        text,
    subtotal       numeric(10,2) not null default 0 check (subtotal >= 0),
    delivery_fee   numeric(10,2) not null default 0 check (delivery_fee >= 0),
    total          numeric(10,2) not null default 0 check (total >= 0),
    notes          text,
    status         text not null default 'new' check (status in ('new', 'preparing', 'done', 'cancelled')),
    created_at     timestamptz not null default now(),
    constraint dinein_needs_table check (type <> 'dinein' or coalesce(table_number, '') <> ''),
    constraint delivery_needs_address check (type <> 'delivery' or (coalesce(area, '') <> '' and coalesce(address, '') <> ''))
);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

create table if not exists public.order_items (
    id          uuid primary key default gen_random_uuid(),
    order_id    uuid not null references public.orders(id) on delete cascade,
    item_id     text,
    name        text not null,
    unit_price  numeric(10,2) not null check (unit_price >= 0),
    quantity    int not null check (quantity > 0 and quantity <= 99),
    line_total  numeric(10,2) generated always as (unit_price * quantity) stored
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ============ الحجوزات ============
create table if not exists public.reservations (
    id          uuid primary key default gen_random_uuid(),
    name        text not null,
    phone       text not null,
    day         date not null,
    time        time not null,
    party_size  int  not null check (party_size between 1 and 20),
    status      text not null default 'new' check (status in ('new', 'confirmed', 'seated', 'cancelled')),
    created_at  timestamptz not null default now()
);
create index if not exists reservations_day_idx on public.reservations (day, time);

-- ============ updated_at ============
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch before update on public.menu_items
    for each row execute function public.touch_updated_at();

-- ============ صلاحيات الوصول ============
-- editor = مستخدم مسجل في Supabase Auth و موجود في app_editors.
create table if not exists public.app_editors (
    user_id uuid primary key references auth.users(id) on delete cascade,
    email   text,
    added_at timestamptz not null default now()
);

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
    select exists (select 1 from public.app_editors where user_id = auth.uid());
$$;

alter table public.menu_categories enable row level security;
alter table public.menu_items      enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.reservations    enable row level security;
alter table public.app_editors     enable row level security;

-- المنيو: الكل يقرا، المحرر بس يكتب
drop policy if exists "menu categories readable" on public.menu_categories;
create policy "menu categories readable" on public.menu_categories for select using (true);
drop policy if exists "menu categories writable by editor" on public.menu_categories;
create policy "menu categories writable by editor" on public.menu_categories for all
    using (public.is_editor()) with check (public.is_editor());

drop policy if exists "menu items readable" on public.menu_items;
create policy "menu items readable" on public.menu_items for select using (true);
drop policy if exists "menu items writable by editor" on public.menu_items;
create policy "menu items writable by editor" on public.menu_items for all
    using (public.is_editor()) with check (public.is_editor());

-- الأوردرات: الزائر يضيف بس، المحرر يقرا و يعدّل
drop policy if exists "orders insert public" on public.orders;
create policy "orders insert public" on public.orders for insert to anon, authenticated with check (true);
drop policy if exists "orders read editor" on public.orders;
create policy "orders read editor" on public.orders for select to authenticated using (public.is_editor());
drop policy if exists "orders update editor" on public.orders;
create policy "orders update editor" on public.orders for update to authenticated
    using (public.is_editor()) with check (public.is_editor());

drop policy if exists "order items insert public" on public.order_items;
create policy "order items insert public" on public.order_items for insert to anon, authenticated with check (true);
drop policy if exists "order items read editor" on public.order_items;
create policy "order items read editor" on public.order_items for select to authenticated using (public.is_editor());

-- الحجوزات: الزائر يضيف بس، المحرر يقرا و يعدّل
drop policy if exists "reservations insert public" on public.reservations;
create policy "reservations insert public" on public.reservations for insert to anon, authenticated with check (true);
drop policy if exists "reservations read editor" on public.reservations;
create policy "reservations read editor" on public.reservations for select to authenticated using (public.is_editor());
drop policy if exists "reservations update editor" on public.reservations;
create policy "reservations update editor" on public.reservations for update to authenticated
    using (public.is_editor()) with check (public.is_editor());

drop policy if exists "editors read self" on public.app_editors;
create policy "editors read self" on public.app_editors for select to authenticated using (user_id = auth.uid());

-- ============ بيانات المنيو الأولية ============
-- (المنيو الحالي بيتحمّل من الموقع، السطور دي بتخلي الداتابيز تبدأ بمنيو فاضي جاهز للتعديل)
insert into public.menu_categories (id, name, note, sort_order) values
    ('breakfast', 'فطار', 'من ٨ الصبح لـ ١ الضهر', 1),
    ('home', 'أكل بيتي', 'طول اليوم', 2),
    ('grill', 'مشاوي', 'من ٢ الضهر لـ ١٢:٣٠ بالليل', 3),
    ('mezze', 'مقبلات و سلطات', 'تتقدم مع أي طبق', 4),
    ('dessert', 'حلويات', 'تتعمل في المحل', 5),
    ('drinks', 'مشروبات', 'قهوة بلدي و عصير طازج', 6)
on conflict (id) do nothing;

-- ============ خطوة أخيرة: إضافة المحرر ============
-- بعد ما تعمل مستخدم من Authentication → Users، شغّل السطر ده (بدّل الايميل):
-- insert into public.app_editors (user_id, email)
-- select id, email from auth.users where email = 'cashier@example.com'
-- on conflict (user_id) do nothing;
