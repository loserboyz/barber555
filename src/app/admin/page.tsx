import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  AdminDashboard,
  type AdminBarberMap,
  type AdminBooking,
  type AdminServiceMap,
} from "@/components/AdminDashboard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin — 5.55 Barbershop",
  description: "Kelola jadwal booking harian 5.55 Barbershop.",
};

function getJakartaWorkingDays(count: number): string[] {
  const nowJakartaStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [y, m, d] = nowJakartaStr.split("-").map(Number);
  const days: string[] = [];

  for (let offset = 0; offset < 7 && days.length < count; offset += 1) {
    const dt = new Date(Date.UTC(y, m - 1, d + offset));
    // 0 = Minggu
    if (dt.getUTCDay() !== 0) {
      days.push(dt.toISOString().slice(0, 10));
    }
  }
  return days;
}

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error: adminErr } = await supabase.rpc("is_admin");
  if (adminErr || !isAdmin) {
    redirect("/admin/login");
  }

  const workDays = getJakartaWorkingDays(3);

  const [bookingsRes, servicesRes, barbersRes] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, code, service_id, service_ids, barber_id, customer_name, phone, booking_date, slot_time, duration_min, total_price, status, is_demo"
      )
      .in("booking_date", workDays)
      .order("booking_date", { ascending: true })
      .order("slot_time", { ascending: true })
      .order("id", { ascending: true }),
    supabase.from("services").select("id, name"),
    supabase.rpc("list_barbers"),
  ]);

  const servicesMap: AdminServiceMap = {};
  for (const s of (servicesRes.data ?? []) as Array<{
    id: number;
    name: string;
  }>) {
    servicesMap[s.id] = s.name;
  }

  const barbersMap: AdminBarberMap = {};
  for (const b of (barbersRes.data ?? []) as Array<{
    id: number;
    name: string;
    avatar: string;
  }>) {
    barbersMap[b.id] = { name: b.name, avatar: b.avatar };
  }

  const bookings = (bookingsRes.data ?? []) as AdminBooking[];
  const loadError = Boolean(
    bookingsRes.error || servicesRes.error || barbersRes.error
  );

  return (
    <AdminDashboard
      workDays={workDays}
      initialBookings={bookings}
      barbersMap={barbersMap}
      servicesMap={servicesMap}
      loadError={loadError}
    />
  );
}
