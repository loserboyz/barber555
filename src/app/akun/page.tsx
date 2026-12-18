import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import {
  formatFullDate,
  formatRupiah,
  formatSlotTime,
  resolveAvatarSrc,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Akun Saya — 5.55 Barbershop",
  description: "Daftar riwayat booking akun pelanggan 5.55 Barbershop.",
};

type CustomerBooking = {
  id: number;
  code: string;
  service_id: number;
  service_ids: number[];
  barber_id: number;
  booking_date: string;
  slot_time: string;
  duration_min: number;
  total_price: number;
  status: "menunggu" | "selesai" | "batal";
};

const STATUS_STYLE: Record<
  CustomerBooking["status"],
  { label: string; className: string }
> = {
  menunggu: {
    label: "Menunggu",
    className: "bg-emas/15 text-emas",
  },
  selesai: {
    label: "Selesai",
    className: "bg-hijau/15 text-hijau",
  },
  batal: {
    label: "Batal",
    className: "bg-merah/15 text-merah",
  },
};

export default async function AkunPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/masuk");
  }

  const [bookingsRes, servicesRes, barbersRes] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id, code, service_id, service_ids, barber_id, booking_date, slot_time, duration_min, total_price, status"
      )
      .order("booking_date", { ascending: false })
      .order("slot_time", { ascending: false }),
    supabase.from("services").select("id, name"),
    supabase.rpc("list_barbers"),
  ]);

  const servicesMap: Record<number, string> = {};
  for (const s of (servicesRes.data ?? []) as Array<{
    id: number;
    name: string;
  }>) {
    servicesMap[s.id] = s.name;
  }

  const barbersMap: Record<number, { name: string; avatar: string }> = {};
  for (const b of (barbersRes.data ?? []) as Array<{
    id: number;
    name: string;
    avatar: string;
  }>) {
    barbersMap[b.id] = { name: b.name, avatar: b.avatar };
  }

  const bookings = (bookingsRes.data ?? []) as CustomerBooking[];
  const displayName =
    typeof user.user_metadata?.nama === "string" &&
    user.user_metadata.nama.trim().length > 0
      ? user.user_metadata.nama
      : user.email ?? "Pelanggan";

  return (
    <>
      <PageHeader
        showBack
        backFallbackHref="/"
        title="Akun Saya"
        initialLoggedIn={true}
      />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4 py-6">
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-garis bg-permukaan p-4">
          <div className="min-w-0">
            <p className="text-xs text-abu">Masuk sebagai</p>
            <p className="truncate font-heading text-base font-bold text-krem">
              {displayName}
            </p>
            {user.email && (
              <p className="truncate text-xs text-abu">{user.email}</p>
            )}
          </div>
          <Link
            href="/booking"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[10px] bg-emas px-4 font-heading text-xs font-bold text-arang transition-opacity hover:opacity-90"
          >
            Booking
          </Link>
        </div>

        <h2 className="mt-6 font-heading text-lg font-bold text-krem">
          Booking saya
        </h2>

        {bookingsRes.error ? (
          <div className="mt-3 rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
            Gagal memuat riwayat booking. Silakan muat ulang halaman.
          </div>
        ) : bookings.length === 0 ? (
          <div className="mt-3 rounded-[12px] border border-garis bg-permukaan p-6 text-center">
            <p className="text-sm text-abu">
              Kamu belum memiliki riwayat booking.
            </p>
            <Link
              href="/booking"
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90"
            >
              Booking Sekarang
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {bookings.map((booking) => {
              const barber = barbersMap[booking.barber_id];
              const ids =
                booking.service_ids && booking.service_ids.length > 0
                  ? booking.service_ids
                  : [booking.service_id];
              const serviceNames = ids.map(
                (id) => servicesMap[id] ?? `Layanan #${id}`
              );
              const statusInfo = STATUS_STYLE[booking.status];

              return (
                <div
                  key={booking.id}
                  className="rounded-[12px] border border-garis bg-permukaan p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold tracking-wider text-emas">
                      #{booking.code}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm font-medium text-krem">
                    {serviceNames.join(", ")}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-garis pt-3">
                    <div className="flex items-center gap-2">
                      <Image
                        src={resolveAvatarSrc(barber?.avatar ?? "/icon.svg")}
                        alt={barber?.name ?? "Tukang cukur"}
                        width={32}
                        height={32}
                        className="h-8 w-8 rounded-[6px] object-cover [image-rendering:pixelated]"
                      />
                      <span className="text-xs font-medium text-krem">
                        {barber?.name ?? `Barber #${booking.barber_id}`}
                      </span>
                    </div>
                    <span className="font-heading text-sm font-bold text-emas">
                      {formatRupiah(booking.total_price)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-abu">
                    {formatFullDate(booking.booking_date)} ·{" "}
                    {formatSlotTime(booking.slot_time)} ({booking.duration_min}{" "}
                    menit)
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
