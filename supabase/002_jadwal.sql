-- Jalankan SESUDAH schema.sql (cukup sekali)
-- Jeda tukang cukur: tiap booking mengunci 2 jam (layanan <= 60 menit) atau 3 jam (lebih lama)
alter table public.bookings add column if not exists block_min integer not null default 120;
update public.bookings set block_min = case when duration_min <= 60 then 120 else 180 end;
create or replace function public.set_block_min() returns trigger language plpgsql set search_path = ''
as $$ begin new.block_min := case when new.duration_min <= 60 then 120 else 180 end; return new; end $$;
drop trigger if exists bookings_jeda on public.bookings;
create trigger bookings_jeda before insert on public.bookings for each row execute function public.set_block_min();
alter table public.bookings drop constraint if exists bookings_tidak_bentrok;
alter table public.bookings add constraint bookings_tidak_bentrok exclude using gist (
  barber_id with =,
  tsrange(booking_date + slot_time, booking_date + slot_time + make_interval(mins => block_min)) with &&
) where (status <> 'batal');

alter table public.bookings add column is_demo boolean not null default false;
create table public.settings (id boolean primary key default true check (id), demo_penuh boolean not null default true);
insert into public.settings default values;
alter table public.settings enable row level security;

-- 3 hari kerja yang bisa dipilih, mulai hari ini (Minggu dilewati)
create function public.booking_days() returns setof date
language sql stable set search_path = ''
as $$
  select d::date from generate_series((now() at time zone 'Asia/Jakarta')::date,
                                      (now() at time zone 'Asia/Jakarta')::date + 6, interval '1 day') d
  where extract(isodow from d) < 7 order by d limit 3
$$;

-- Jam kosong: hari ini minimal 2 jam dari sekarang
create or replace function public.get_available_slots(p_date date, p_service_id integer, p_barber_id integer default null)
returns setof time language sql stable security definer set search_path = ''
as $$
  select t.slot
  from public.services s
  cross join lateral (select make_time(h, 0, 0) as slot, p_date + make_time(h, 0, 0) as mulai
                      from generate_series(10, 20) h) t
  where s.id = p_service_id and s.is_active
    and p_date in (select public.booking_days())
    and t.mulai >= (now() at time zone 'Asia/Jakarta') + interval '2 hours'
    and t.mulai + make_interval(mins => s.duration_min) <= p_date + time '21:00'
    and exists (
      select 1 from public.barbers b
      where not b.on_leave and (p_barber_id is null or b.id = p_barber_id)
        and not exists (
          select 1 from public.bookings k
          where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'
            and (k.booking_date + k.slot_time, k.booking_date + k.slot_time + make_interval(mins => k.block_min))
                overlaps (t.mulai, t.mulai + make_interval(mins => case when s.duration_min <= 60 then 120 else 180 end))))
  order by t.slot
$$;

-- Skenario uji: hari kerja ke-2 selalu penuh (data berlabel "Pelanggan Demo")
create function public.ensure_demo_full() returns void
language plpgsql security definer set search_path = ''
as $$
declare v_day date; v_barber integer; v_service integer; h integer;
begin
  if not (select demo_penuh from public.settings) then return; end if;
  perform pg_advisory_xact_lock(555);
  select d into v_day from public.booking_days() d order by d offset 1 limit 1;
  delete from public.bookings where is_demo and booking_date <> v_day;
  if exists (select 1 from public.bookings where is_demo and booking_date = v_day) then return; end if;
  select id into v_service from public.services where name = 'Potong + Keramas';
  for v_barber in select id from public.barbers where not on_leave loop
    for h in 10..20 loop
      begin
        insert into public.bookings (service_id, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price, is_demo)
        values (v_service, v_barber, 'Pelanggan Demo', '0000000000', v_day, make_time(h,0,0), 60, 45000, true);
      exception when exclusion_violation then null; -- sudah ada booking asli
      end;
    end loop;
  end loop;
end $$;

-- Status 3 hari: tersedia, penuh, atau lewat (sudah terlalu malam untuk hari ini)
create function public.get_days(p_service_id integer, p_barber_id integer default null)
returns table (tanggal date, status text, sisa_jam integer)
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.ensure_demo_full();
  return query
  select d,
    case when n.jml > 0 then 'tersedia'
         when d = (now() at time zone 'Asia/Jakarta')::date
              and (now() at time zone 'Asia/Jakarta') + interval '2 hours' > d + time '20:00' then 'lewat'
         else 'penuh' end,
    n.jml
  from public.booking_days() d
  cross join lateral (select count(*)::int as jml from public.get_available_slots(d, p_service_id, p_barber_id)) n
  order by d;
end $$;

revoke execute on function public.ensure_demo_full() from public, anon, authenticated;
grant execute on function public.get_days(integer,integer) to anon, authenticated;
