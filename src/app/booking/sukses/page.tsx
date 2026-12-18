import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import {
  formatFullDate,
  formatRupiah,
  formatSlotTime,
  resolveAvatarSrc,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Berhasil — 5.55 Barbershop",
  description: "Ringkasan dan kode booking jadwal kamu di 5.55 Barbershop.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function getParamList(
  params: Record<string, string | string[] | undefined>,
  key: string
): string[] {
  const value = params[key];
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return [value];
}

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const code = getParam(params, "code");
  const serviceList = getParamList(params, "service");
  const barber = getParam(params, "barber");
  const avatarRaw = getParam(params, "avatar");
  const dateStr = getParam(params, "date");
  const timeStr = getParam(params, "time");
  const priceNum = Number.parseInt(getParam(params, "price"), 10);

  const avatarSrc = avatarRaw ? resolveAvatarSrc(avatarRaw) : "/icon.svg";
  const isDefaultIcon = avatarSrc === "/icon.svg";

  const formattedTime =
    dateStr && timeStr
      ? `${formatFullDate(dateStr)}, ${formatSlotTime(timeStr)}`
      : "-";

  return (
    <>
      <PageHeader showBack backFallbackHref="/" />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col items-center justify-center px-4 py-8 text-center">
        {!code ? (
          <div className="w-full rounded-[12px] border border-garis bg-permukaan p-6">
            <h1 className="font-heading text-xl font-bold text-krem">
              Data booking tidak ditemukan
            </h1>
            <p className="mt-2 text-sm text-abu">
              Silakan buat pesanan baru terlebih dahulu.
            </p>
            <Link
              href="/booking"
              className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90"
            >
              Booking Sekarang
            </Link>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center">
            <Image
              src={avatarSrc}
              alt={barber || "Tukang cukur"}
              width={96}
              height={96}
              className={`h-[96px] w-[96px] rounded-[12px] object-cover ${
                isDefaultIcon
                  ? "border border-garis bg-permukaan p-3"
                  : "[image-rendering:pixelated]"
              }`}
            />

            <h1 className="mt-5 font-heading text-2xl font-bold text-krem">
              Booking berhasil!
            </h1>

            <div className="mt-5 w-full rounded-[12px] border-2 border-dashed border-emas bg-permukaan px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-abu">
                Kode Booking
              </p>
              <p className="mt-1 font-heading text-[38px] font-bold leading-tight tracking-[0.18em] text-emas">
                {code}
              </p>
            </div>

            <div className="mt-5 w-full divide-y divide-garis rounded-[12px] border border-garis bg-permukaan px-4 text-left">
              <div className="flex items-start justify-between gap-3 py-3">
                <span className="shrink-0 text-xs text-abu">Layanan</span>
                {serviceList.length <= 1 ? (
                  <span className="text-right text-sm font-medium text-krem">
                    {serviceList[0] || "-"}
                  </span>
                ) : (
                  <ul className="flex flex-col items-end gap-1 text-right text-sm font-medium text-krem">
                    {serviceList.map((name, idx) => (
                      <li key={`${name}-${idx}`}>{name}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-xs text-abu">Tukang cukur</span>
                <span className="text-right text-sm font-medium text-krem">
                  {barber || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-xs text-abu">Waktu</span>
                <span className="text-right text-sm font-medium text-krem">
                  {formattedTime}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-xs text-abu">Total</span>
                <span className="text-right font-heading text-sm font-bold text-emas">
                  {Number.isFinite(priceNum) ? formatRupiah(priceNum) : "-"}
                </span>
              </div>
            </div>

            <Link
              href="/"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] border border-garis px-6 text-sm font-semibold text-krem transition-colors hover:border-emas hover:text-emas"
            >
              Kembali ke beranda
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
