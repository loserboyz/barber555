-- 5.55 Barbershop: jalankan sekali di Supabase > SQL Editor
create extension if not exists btree_gist;

create table public.services (
  id serial primary key,
  category text not null,
  name text not null unique,
  price integer not null check (price >= 0),
  duration_min integer not null check (duration_min between 15 and 180),
  is_active boolean not null default true
);

create table public.barbers (
  id serial primary key,
  name text not null unique,
  avatar text not null,
  on_leave boolean not null default false,
  base_served integer not null default 0   -- angka contoh untuk demo
);

create table public.bookings (
  id bigint generated always as identity primary key,
  code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)),
  service_id integer not null references public.services(id),
  barber_id integer not null references public.barbers(id),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 60),
  phone text not null check (phone ~ '^[0-9]{9,15}$'),
  booking_date date not null,
  slot_time time not null,
  duration_min integer not null,
  total_price integer not null,
  status text not null default 'menunggu' check (status in ('menunggu','selesai','batal')),
  created_at timestamptz not null default now(),
  -- Kunci anti bentrok: satu tukang cukur tidak bisa punya jadwal yang tumpang tindih
  constraint bookings_tidak_bentrok exclude using gist (
    barber_id with =,
    tsrange(booking_date + slot_time, booking_date + slot_time + make_interval(mins => duration_min)) with &&
  ) where (status <> 'batal')
);

create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.services enable row level security;
alter table public.barbers  enable row level security;
alter table public.bookings enable row level security;
alter table public.admins   enable row level security;

create policy "layanan bisa dilihat" on public.services for select using (is_active or public.is_admin());
create policy "kapster bisa dilihat" on public.barbers  for select using (true);
create policy "admin lihat booking"  on public.bookings for select to authenticated using (public.is_admin());
create policy "admin ubah booking"   on public.bookings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Daftar tukang cukur + jumlah kepala yang sudah dilayani
create function public.list_barbers()
returns table (id integer, name text, avatar text, on_leave boolean, total_served integer)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.name, b.avatar, b.on_leave,
         b.base_served + (select count(*)::int from public.bookings k where k.barber_id = b.id and k.status = 'selesai')
  from public.barbers b order by b.on_leave, b.id
$$;

-- Jam mulai yang kosong. p_barber_id NULL = "Siapa saja"
create function public.get_available_slots(p_date date, p_service_id integer, p_barber_id integer default null)
returns setof time language sql stable security definer set search_path = ''
as $$
  select t.slot
  from public.services s
  cross join lateral (select make_time(h, 0, 0) as slot, p_date + make_time(h, 0, 0) as mulai
                      from generate_series(10, 20) h) t
  where s.id = p_service_id and s.is_active
    and extract(isodow from p_date) < 7
    and p_date <= (now() at time zone 'Asia/Jakarta')::date + 14
    and t.mulai > now() at time zone 'Asia/Jakarta'
    and t.mulai + make_interval(mins => s.duration_min) <= p_date + time '21:00'
    and exists (
      select 1 from public.barbers b
      where not b.on_leave and (p_barber_id is null or b.id = p_barber_id)
        and not exists (
          select 1 from public.bookings k
          where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'
            and (k.booking_date + k.slot_time, k.booking_date + k.slot_time + make_interval(mins => k.duration_min))
                overlaps (t.mulai, t.mulai + make_interval(mins => s.duration_min))))
  order by t.slot
$$;

create function public.create_booking(p_service_id integer, p_name text, p_phone text, p_date date, p_time time, p_barber_id integer default null)
returns text language plpgsql security definer set search_path = ''
as $$
declare v_code text; v_dur integer; v_price integer; v_barber integer;
begin
  select duration_min, price into v_dur, v_price from public.services where id = p_service_id and is_active;
  if not found then raise exception 'PILIHAN_TIDAK_VALID'; end if;

  -- pilih kapster kosong; untuk "Siapa saja" dahulukan yang jadwalnya paling sedikit hari itu
  select b.id into v_barber from public.barbers b
  where (p_barber_id is null or b.id = p_barber_id)
    and exists (select 1 from public.get_available_slots(p_date, p_service_id, b.id) x where x = p_time)
  order by (select count(*) from public.bookings k where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'), b.id
  limit 1;
  if v_barber is null then raise exception 'JAM_TIDAK_TERSEDIA'; end if;

  insert into public.bookings (service_id, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price)
  values (p_service_id, v_barber, trim(p_name), p_phone, p_date, p_time, v_dur, v_price)
  returning code into v_code;
  return v_code;
exception when exclusion_violation then
  raise exception 'JAM_TIDAK_TERSEDIA';
end $$;

grant execute on function public.list_barbers() to anon, authenticated;
grant execute on function public.get_available_slots(date,integer,integer) to anon, authenticated;
grant execute on function public.create_booking(integer,text,text,date,time,integer) to anon, authenticated;

-- Data contoh (fiktif)
insert into public.barbers (name, avatar, on_leave, base_served) values
  ('Fadjroel', '/avatars/fadjroel.svg', false, 17),
  ('Sigit',    '/avatars/sigit.svg',    false, 12),
  ('Kak Jo',   '/avatars/kakjo.svg',    false, 9),
  ('Jessica',  '/avatars/jessica.svg',  false, 14),
  ('Bang Rio', '/avatars/rio.svg',      true,  6);

insert into public.services (category, name, price, duration_min) values
  ('Potong', 'Potong Rambut', 35000, 45),
  ('Potong', 'Potong + Keramas', 45000, 60),
  ('Potong', 'Cukur Jenggot & Kumis', 20000, 30),
  ('Perawatan', 'Creambath', 60000, 60),
  ('Perawatan', 'Hair Mask', 70000, 45),
  ('Perawatan', 'Hair Spa Anti Ketombe', 80000, 60),
  ('Warna', 'Semir Hitam', 50000, 60),
  ('Warna', 'Coloring Fashion', 150000, 120),
  ('Warna', 'Highlight', 180000, 120),
  ('Styling', 'Smoothing Pria', 175000, 120),
  ('Styling', 'Down Perm', 120000, 90),
  ('Paket', 'Paket 5.55 (Potong, Keramas, Pijat)', 55000, 60);
