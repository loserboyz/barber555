-- Jalankan SESUDAH 003_multi_layanan.sql (cukup sekali)
-- Akun pelanggan: booking yang dibuat saat login tercatat atas akun itu; pelanggan hanya bisa MELIHAT booking miliknya.
-- Booking tanpa login tetap berfungsi (user_id kosong).

alter table public.bookings add column if not exists user_id uuid references auth.users(id) on delete set null;

drop policy if exists "pelanggan lihat booking sendiri" on public.bookings;
create policy "pelanggan lihat booking sendiri" on public.bookings
  for select to authenticated using (user_id = auth.uid());

create or replace function public.create_booking(p_service_ids integer[], p_name text, p_phone text, p_date date, p_time time, p_barber_id integer default null)
returns text language plpgsql security definer set search_path = ''
as $$
declare v_code text; v_dur integer; v_price integer; v_first integer; v_barber integer;
begin
  select durasi, harga, pertama into v_dur, v_price, v_first from public.paket(p_service_ids);

  select b.id into v_barber from public.barbers b
  where (p_barber_id is null or b.id = p_barber_id)
    and exists (select 1 from public.get_available_slots(p_date, p_service_ids, b.id) x where x = p_time)
  order by (select count(*) from public.bookings k where k.barber_id = b.id and k.booking_date = p_date and k.status <> 'batal'), b.id
  limit 1;
  if v_barber is null then raise exception 'JAM_TIDAK_TERSEDIA'; end if;

  insert into public.bookings (service_id, service_ids, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price, user_id)
  values (v_first, p_service_ids, v_barber, trim(p_name), p_phone, p_date, p_time, v_dur, v_price, auth.uid())
  returning code into v_code;
  return v_code;
exception when exclusion_violation then
  raise exception 'JAM_TIDAK_TERSEDIA';
end $$;
grant execute on function public.create_booking(integer[], text, text, date, time, integer) to anon, authenticated;
