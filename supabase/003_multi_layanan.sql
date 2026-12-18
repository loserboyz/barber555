-- Jalankan SESUDAH schema.sql dan 002_jadwal.sql (cukup sekali)
-- Satu booking boleh berisi beberapa layanan dari kategori mana pun.
-- Durasi dan harga dijumlahkan. Tiap booking mengunci jadwal tukang cukur selama
-- (durasi + 60 menit jeda) dibulatkan ke atas per 30 menit. Jam mulai kini tiap 30 menit.

alter table public.bookings add column if not exists service_ids integer[] not null default '{}';
update public.bookings set service_ids = array[service_id] where service_ids = '{}';

create or replace function public.hitung_block(p_durasi integer) returns integer
language sql immutable set search_path = ''
as $$ select ((p_durasi + 60 + 29) / 30) * 30 $$;

create or replace function public.set_block_min() returns trigger language plpgsql set search_path = ''
as $$ begin new.block_min := public.hitung_block(new.duration_min); return new; end $$;

update public.bookings set block_min = public.hitung_block(duration_min);

-- Total durasi dan harga dari daftar layanan (1 sampai 6 layanan, tidak boleh dobel, semua aktif)
create or replace function public.paket(p_ids integer[])
returns table (durasi integer, harga integer, pertama integer)
language plpgsql stable security definer set search_path = ''
as $$
declare n integer;
begin
  if p_ids is null or coalesce(cardinality(p_ids), 0) not between 1 and 6
     or cardinality(p_ids) <> (select count(distinct x) from unnest(p_ids) x) then
    raise exception 'PILIHAN_TIDAK_VALID';
  end if;
  select count(*) into n from public.services where id = any(p_ids) and is_active;
  if n <> cardinality(p_ids) then raise exception 'PILIHAN_TIDAK_VALID'; end if;
  return query select sum(duration_min)::int, sum(price)::int, p_ids[1] from public.services where id = any(p_ids);
end $$;
revoke execute on function public.paket(integer[]) from public, anon, authenticated;

drop function if exists public.get_days(integer, integer);
drop function if exists public.get_available_slots(date, integer, integer);
drop function if exists public.create_booking(integer, text, text, date, time, integer);

-- Jam kosong (tiap 30 menit). Hari ini minimal 2 jam dari sekarang; layanan harus selesai sebelum 21.00
create function public.get_available_slots(p_date date, p_service_ids integer[], p_barber_id integer default null)
returns setof time language plpgsql stable security definer set search_path = ''
as $$
declare v_dur integer; v_block integer;
begin
  select durasi into v_dur from public.paket(p_service_ids);
  v_block := public.hitung_block(v_dur);
  return query
  select t.slot
  from (select time '10:00' + n * interval '30 minutes' as slot,
               p_date + (time '10:00' + n * interval '30 minutes') as mulai
        from generate_series(0, 21) n) t
  where p_date in (select public.booking_days())
    and t.mulai >= (now() at time zone 'Asia/Jakarta') + interval '2 hours'
    and t.mulai + make_interval(mins => v_dur) <= p_date + time '21:00'
    and exists (
      select 1 from public.barbers b
      where not b.on_leave and (p_barber_id is null or b.id = p_barber_id)
        and not exists (
          select 1 from public.bookings k
          where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'
            and (k.booking_date + k.slot_time, k.booking_date + k.slot_time + make_interval(mins => k.block_min))
                overlaps (t.mulai, t.mulai + make_interval(mins => v_block))))
  order by t.slot;
end $$;

create function public.create_booking(p_service_ids integer[], p_name text, p_phone text, p_date date, p_time time, p_barber_id integer default null)
returns text language plpgsql security definer set search_path = ''
as $$
declare v_code text; v_dur integer; v_price integer; v_first integer; v_barber integer;
begin
  select durasi, harga, pertama into v_dur, v_price, v_first from public.paket(p_service_ids);

  -- pilih kapster kosong; untuk "Siapa saja" dahulukan yang jadwalnya paling sedikit hari itu
  select b.id into v_barber from public.barbers b
  where (p_barber_id is null or b.id = p_barber_id)
    and exists (select 1 from public.get_available_slots(p_date, p_service_ids, b.id) x where x = p_time)
  order by (select count(*) from public.bookings k where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'), b.id
  limit 1;
  if v_barber is null then raise exception 'JAM_TIDAK_TERSEDIA'; end if;

  insert into public.bookings (service_id, service_ids, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price)
  values (v_first, p_service_ids, v_barber, trim(p_name), p_phone, p_date, p_time, v_dur, v_price)
  returning code into v_code;
  return v_code;
exception when exclusion_violation then
  raise exception 'JAM_TIDAK_TERSEDIA';
end $$;

create or replace function public.ensure_demo_full() returns void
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
        insert into public.bookings (service_id, service_ids, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price, is_demo)
        values (v_service, array[v_service], v_barber, 'Pelanggan Demo', '0000000000', v_day, make_time(h,0,0), 60, 45000, true);
      exception when exclusion_violation then null;
      end;
    end loop;
  end loop;
end $$;
revoke execute on function public.ensure_demo_full() from public, anon, authenticated;

-- Status 3 hari: tersedia, penuh, atau lewat. sisa_jam = jumlah jam mulai yang masih kosong
create function public.get_days(p_service_ids integer[], p_barber_id integer default null)
returns table (tanggal date, status text, sisa_jam integer)
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.ensure_demo_full();
  return query
  select d,
    case when n.jml > 0 then 'tersedia'
         when d = (now() at time zone 'Asia/Jakarta')::date
              and (now() at time zone 'Asia/Jakarta') + interval '2 hours' > d + time '20:30' then 'lewat'
         else 'penuh' end,
    n.jml
  from public.booking_days() d
  cross join lateral (select count(*)::int as jml from public.get_available_slots(d, p_service_ids, p_barber_id)) n
  order by d;
end $$;

grant execute on function public.get_available_slots(date, integer[], integer) to anon, authenticated;
grant execute on function public.get_days(integer[], integer) to anon, authenticated;
grant execute on function public.create_booking(integer[], text, text, date, time, integer) to anon, authenticated;
