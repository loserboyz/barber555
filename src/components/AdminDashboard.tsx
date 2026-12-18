"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/client";
import {
  formatDayMonth,
  formatRupiah,
  formatShortDay,
  formatSlotTime,
  resolveAvatarSrc,
} from "@/lib/format";

export type AdminBooking = {
  id: number;
  code: string;
  service_id: number;
  service_ids: number[];
  barber_id: number;
  customer_name: string;
  phone: string;
  booking_date: string;
  slot_time: string;
  duration_min: number;
  total_price: number;
  status: "menunggu" | "selesai" | "batal";
  is_demo: boolean;
};

export type AdminBarberMap = Record<
  number,
  { name: string; avatar: string }
>;

export type AdminServiceMap = Record<number, string>;

type AdminDashboardProps = {
  workDays: string[];
  initialBookings: AdminBooking[];
  barbersMap: AdminBarberMap;
  servicesMap: AdminServiceMap;
  loadError?: boolean;
};

const STATUS_STYLE: Record<
  AdminBooking["status"],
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

export function AdminDashboard({
  workDays,
  initialBookings,
  barbersMap,
  servicesMap,
  loadError = false,
}: AdminDashboardProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [bookings, setBookings] = useState<AdminBooking[]>(initialBookings);
  const [selectedDay, setSelectedDay] = useState<string>(workDays[0] ?? "");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const dayBookings = useMemo(
    () => bookings.filter((b) => b.booking_date === selectedDay),
    [bookings, selectedDay]
  );

  const todayCount = useMemo(
    () => bookings.filter((b) => b.booking_date === workDays[0]).length,
    [bookings, workDays]
  );

  const counts = useMemo(() => {
    let menunggu = 0;
    let selesai = 0;
    let batal = 0;
    for (const b of dayBookings) {
      if (b.status === "menunggu") menunggu += 1;
      else if (b.status === "selesai") selesai += 1;
      else if (b.status === "batal") batal += 1;
    }
    return { menunggu, selesai, batal };
  }, [dayBookings]);

  function getServiceNames(booking: AdminBooking): string[] {
    const ids =
      booking.service_ids && booking.service_ids.length > 0
        ? booking.service_ids
        : [booking.service_id];
    return ids.map((id) => servicesMap[id] ?? `Layanan #${id}`);
  }

  async function handleStatusChange(
    booking: AdminBooking,
    nextStatus: AdminBooking["status"]
  ) {
    if (booking.is_demo || booking.status === nextStatus) return;

    setActionError(null);
    setUpdatingId(booking.id);

    const { error } = await supabase
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", booking.id);

    setUpdatingId(null);

    if (error) {
      const msg = error.message ?? "";
      if (
        error.code === "23P01" ||
        msg.includes("bookings_tidak_bentrok") ||
        msg.includes("exclusion")
      ) {
        setActionError(
          `Jam ${formatSlotTime(booking.slot_time)} (${barbersMap[booking.barber_id]?.name ?? "tukang cukur"}) sudah terisi booking lain, sehingga pesanan batal tidak bisa diaktifkan kembali.`
        );
      } else {
        setActionError(
          "Gagal mengubah status booking. Silakan coba lagi."
        );
      }
      return;
    }

    setBookings((prev) =>
      prev.map((item) =>
        item.id === booking.id ? { ...item, status: nextStatus } : item
      )
    );
    router.refresh();
  }

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      <PageHeader
        showBack
        backFallbackHref="/"
        title="Dashboard Admin"
        rightSlot={
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex h-[44px] min-h-[44px] items-center rounded-[10px] border border-garis px-3 text-sm font-medium text-abu transition-colors hover:border-merah hover:text-merah disabled:opacity-50"
          >
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        }
      />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-8 lg:px-12">
        {loadError && (
          <div className="mb-4 rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
            Gagal memuat data booking. Silakan muat ulang halaman.
          </div>
        )}

        {actionError && (
          <div className="mb-4 rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
            {actionError}
          </div>
        )}

        {/* Empat kartu angka */}
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-[12px] border border-garis bg-permukaan p-4">
            <p className="text-xs text-abu">Booking hari ini</p>
            <p className="mt-1 font-heading text-2xl font-bold text-krem">
              {todayCount}
            </p>
          </div>
          <div className="rounded-[12px] border border-garis bg-permukaan p-4">
            <p className="text-xs text-abu">Menunggu</p>
            <p className="mt-1 font-heading text-2xl font-bold text-emas">
              {counts.menunggu}
            </p>
          </div>
          <div className="rounded-[12px] border border-garis bg-permukaan p-4">
            <p className="text-xs text-abu">Selesai</p>
            <p className="mt-1 font-heading text-2xl font-bold text-hijau">
              {counts.selesai}
            </p>
          </div>
          <div className="rounded-[12px] border border-garis bg-permukaan p-4">
            <p className="text-xs text-abu">Batal</p>
            <p className="mt-1 font-heading text-2xl font-bold text-merah">
              {counts.batal}
            </p>
          </div>
        </section>

        {/* Tab 3 hari kerja */}
        <section className="mt-6">
          <div className="grid grid-cols-3 gap-2">
            {workDays.map((day) => {
              const isSelected = day === selectedDay;
              const countForDay = bookings.filter(
                (b) => b.booking_date === day
              ).length;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setActionError(null);
                  }}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-[12px] px-2 py-2 text-center transition-colors ${
                    isSelected
                      ? "border-2 border-emas bg-permukaan text-krem"
                      : "border border-garis bg-permukaan text-abu hover:text-krem"
                  }`}
                >
                  <span className="text-xs font-semibold">
                    {formatShortDay(day)}, {formatDayMonth(day)}
                  </span>
                  <span className="text-[11px] text-abu">
                    {countForDay} booking
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Daftar booking */}
        <section className="mt-6">
          {dayBookings.length === 0 ? (
            <div className="rounded-[12px] border border-garis bg-permukaan p-6 text-center text-sm text-abu">
              Belum ada booking untuk tanggal ini.
            </div>
          ) : (
            <>
              {/* Tampilan HP: kartu bertumpuk */}
              <div className="flex flex-col gap-3 md:hidden">
                {dayBookings.map((booking) => {
                  const barber = barbersMap[booking.barber_id];
                  const serviceNames = getServiceNames(booking);
                  const statusInfo = STATUS_STYLE[booking.status];
                  const isBusy = updatingId === booking.id;

                  return (
                    <div
                      key={booking.id}
                      className={`rounded-[12px] border border-garis bg-permukaan p-4 ${
                        booking.is_demo ? "opacity-75" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-heading text-base font-bold text-emas">
                            {formatSlotTime(booking.slot_time)}
                          </span>
                          <span className="text-xs text-abu">
                            #{booking.code}
                          </span>
                          {booking.is_demo && (
                            <span className="rounded-full bg-garis px-2 py-0.5 text-[11px] font-medium text-abu">
                              Demo
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="mt-3">
                        <p className="text-sm font-medium text-krem">
                          {serviceNames.join(", ")}
                        </p>
                        <p className="mt-0.5 text-xs text-abu">
                          {booking.duration_min} menit ·{" "}
                          <span className="font-semibold text-emas">
                            {formatRupiah(booking.total_price)}
                          </span>
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-2.5">
                        <Image
                          src={resolveAvatarSrc(
                            barber?.avatar ?? "/icon.svg"
                          )}
                          alt={barber?.name ?? "Tukang cukur"}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-[6px] object-cover [image-rendering:pixelated]"
                        />
                        <span className="text-xs font-medium text-krem">
                          {barber?.name ?? `Barber #${booking.barber_id}`}
                        </span>
                      </div>

                      <div className="mt-3 border-t border-garis pt-3 text-xs">
                        <p className="font-medium text-krem">
                          {booking.customer_name}
                        </p>
                        <p className="text-abu">{booking.phone}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {booking.status !== "selesai" && (
                          <button
                            type="button"
                            disabled={booking.is_demo || isBusy}
                            onClick={() =>
                              handleStatusChange(booking, "selesai")
                            }
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[10px] border border-hijau/60 bg-hijau/10 px-3 text-xs font-semibold text-hijau transition-colors hover:bg-hijau/20 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Selesai
                          </button>
                        )}
                        {booking.status !== "menunggu" && (
                          <button
                            type="button"
                            disabled={booking.is_demo || isBusy}
                            onClick={() =>
                              handleStatusChange(booking, "menunggu")
                            }
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[10px] border border-emas/60 bg-emas/10 px-3 text-xs font-semibold text-emas transition-colors hover:bg-emas/20 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Menunggu
                          </button>
                        )}
                        {booking.status !== "batal" && (
                          <button
                            type="button"
                            disabled={booking.is_demo || isBusy}
                            onClick={() => handleStatusChange(booking, "batal")}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[10px] border border-merah/60 bg-merah/10 px-3 text-xs font-semibold text-merah transition-colors hover:bg-merah/20 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Batal
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tampilan Desktop: tabel */}
              <div className="hidden overflow-x-auto rounded-[12px] border border-garis bg-permukaan md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-garis text-xs uppercase tracking-wider text-abu">
                      <th className="px-4 py-3 font-semibold">Jam</th>
                      <th className="px-4 py-3 font-semibold">Tukang cukur</th>
                      <th className="px-4 py-3 font-semibold">Layanan</th>
                      <th className="px-4 py-3 font-semibold">Pelanggan</th>
                      <th className="px-4 py-3 font-semibold">Total</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-garis">
                    {dayBookings.map((booking) => {
                      const barber = barbersMap[booking.barber_id];
                      const serviceNames = getServiceNames(booking);
                      const statusInfo = STATUS_STYLE[booking.status];
                      const isBusy = updatingId === booking.id;

                      return (
                        <tr
                          key={booking.id}
                          className={booking.is_demo ? "opacity-75" : ""}
                        >
                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <p className="font-heading font-bold text-emas">
                              {formatSlotTime(booking.slot_time)}
                            </p>
                            <p className="text-xs text-abu">#{booking.code}</p>
                            {booking.is_demo && (
                              <span className="mt-1 inline-block rounded-full bg-garis px-2 py-0.5 text-[11px] font-medium text-abu">
                                Demo
                              </span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <div className="flex items-center gap-2.5">
                              <Image
                                src={resolveAvatarSrc(
                                  barber?.avatar ?? "/icon.svg"
                                )}
                                alt={barber?.name ?? "Tukang cukur"}
                                width={32}
                                height={32}
                                className="h-8 w-8 rounded-[6px] object-cover [image-rendering:pixelated]"
                              />
                              <span className="text-sm font-medium text-krem">
                                {barber?.name ?? `Barber #${booking.barber_id}`}
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-3 align-top">
                            <ul className="space-y-0.5 text-sm text-krem">
                              {serviceNames.map((name, idx) => (
                                <li key={`${name}-${idx}`}>{name}</li>
                              ))}
                            </ul>
                            <p className="mt-1 text-xs text-abu">
                              {booking.duration_min} menit
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <p className="font-medium text-krem">
                              {booking.customer_name}
                            </p>
                            <p className="text-xs text-abu">{booking.phone}</p>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 align-top font-semibold text-emas">
                            {formatRupiah(booking.total_price)}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                            >
                              {statusInfo.label}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <div className="flex items-center gap-2">
                              {booking.status !== "selesai" && (
                                <button
                                  type="button"
                                  disabled={booking.is_demo || isBusy}
                                  onClick={() =>
                                    handleStatusChange(booking, "selesai")
                                  }
                                  className="inline-flex min-h-[36px] items-center rounded-[8px] border border-hijau/60 bg-hijau/10 px-2.5 text-xs font-semibold text-hijau transition-colors hover:bg-hijau/20 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                  Selesai
                                </button>
                              )}
                              {booking.status !== "menunggu" && (
                                <button
                                  type="button"
                                  disabled={booking.is_demo || isBusy}
                                  onClick={() =>
                                    handleStatusChange(booking, "menunggu")
                                  }
                                  className="inline-flex min-h-[36px] items-center rounded-[8px] border border-emas/60 bg-emas/10 px-2.5 text-xs font-semibold text-emas transition-colors hover:bg-emas/20 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                  Menunggu
                                </button>
                              )}
                              {booking.status !== "batal" && (
                                <button
                                  type="button"
                                  disabled={booking.is_demo || isBusy}
                                  onClick={() =>
                                    handleStatusChange(booking, "batal")
                                  }
                                  className="inline-flex min-h-[36px] items-center rounded-[8px] border border-merah/60 bg-merah/10 px-2.5 text-xs font-semibold text-merah transition-colors hover:bg-merah/20 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                  Batal
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  );
}
