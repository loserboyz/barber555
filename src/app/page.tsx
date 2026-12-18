import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah, resolveAvatarSrc } from "@/lib/format";

export const dynamic = "force-dynamic";

type Barber = {
  id: number;
  name: string;
  avatar: string;
  on_leave: boolean;
  total_served: number;
};

type Service = {
  id: number;
  category: string;
  name: string;
  price: number;
  duration_min: number;
};

function getJakartaOpenStatus(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value;
  const hourStr = parts.find((p) => p.type === "hour")?.value;
  const hour = hourStr ? Number.parseInt(hourStr, 10) : -1;

  const isWorkday = weekday !== "Sun";
  return isWorkday && hour >= 10 && hour < 21;
}

function groupServicesByCategory(services: Service[]): Array<[string, Service[]]> {
  const grouped = new Map<string, Service[]>();
  for (const service of services) {
    const existing = grouped.get(service.category);
    if (existing) {
      existing.push(service);
    } else {
      grouped.set(service.category, [service]);
    }
  }
  return Array.from(grouped.entries());
}

export default async function HomePage() {
  const supabase = await createClient();

  const [barbersResult, servicesResult, userResult] = await Promise.all([
    supabase.rpc("list_barbers"),
    supabase
      .from("services")
      .select("id, category, name, price, duration_min")
      .eq("is_active", true)
      .order("id"),
    supabase.auth.getUser(),
  ]);

  const barbers = (barbersResult.data ?? []) as Barber[];
  const services = (servicesResult.data ?? []) as Service[];
  const serviceGroups = groupServicesByCategory(services);
  const isOpenNow = getJakartaOpenStatus(new Date());
  const isLoggedIn = Boolean(userResult.data.user);

  return (
    <>
      <PageHeader initialLoggedIn={isLoggedIn} />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4">
        <div className="flex flex-col">
      {/* Hero */}
      <section className="py-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emas">
          BARBERSHOP · SENIN–SABTU
        </p>
        <h1 className="mt-2 font-heading text-[34px] font-bold leading-[1.15] text-krem">
          Pas Waktunya, Pas Gayanya.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-abu">
          Pilih layanan dan tukang cukur favoritmu, lalu kunci jam potong tanpa
          perlu antre di tempat.
        </p>
        <Link
          href="/booking"
          className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-base font-bold text-arang transition-opacity hover:opacity-90"
        >
          Booking Sekarang
        </Link>
      </section>

      <div className="-mx-4 garis-miring" aria-hidden="true" />

      {/* Tim 5.55 */}
      <section className="py-8">
        <h2 className="font-heading text-xl font-bold text-krem">Tim 5.55</h2>

        {barbersResult.error ? (
          <div className="mt-4 rounded-[12px] border border-merah/40 bg-merah/10 p-4 text-sm text-merah">
            Gagal memuat daftar tukang cukur. Silakan muat ulang halaman.
          </div>
        ) : barbers.length === 0 ? (
          <div className="mt-4 rounded-[12px] border border-garis bg-permukaan p-4 text-sm text-abu">
            Belum ada data tukang cukur yang tersedia.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className={`flex flex-col items-center rounded-[12px] border border-garis bg-permukaan p-4 text-center ${
                  barber.on_leave ? "opacity-75" : ""
                }`}
              >
                <Image
                  src={resolveAvatarSrc(barber.avatar)}
                  alt={barber.name}
                  width={88}
                  height={88}
                  className="h-[88px] w-[88px] rounded-[8px] object-cover [image-rendering:pixelated]"
                />
                <p className="mt-3 font-heading text-base font-bold text-krem">
                  {barber.name}
                </p>
                <p className="mt-0.5 text-[12px] text-abu">
                  {barber.total_served} kepala dilayani
                </p>
                <p
                  className={`mt-2 text-xs font-medium ${
                    barber.on_leave ? "text-abu" : "text-hijau"
                  }`}
                >
                  {barber.on_leave ? "● Sedang cuti" : "● Tersedia"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="-mx-4 garis-miring" aria-hidden="true" />

      {/* Layanan */}
      <section className="py-8">
        <h2 className="font-heading text-xl font-bold text-krem">Layanan</h2>

        {servicesResult.error ? (
          <div className="mt-4 rounded-[12px] border border-merah/40 bg-merah/10 p-4 text-sm text-merah">
            Gagal memuat daftar layanan. Silakan muat ulang halaman.
          </div>
        ) : serviceGroups.length === 0 ? (
          <div className="mt-4 rounded-[12px] border border-garis bg-permukaan p-4 text-sm text-abu">
            Belum ada layanan aktif saat ini.
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-6">
            {serviceGroups.map(([category, items]) => (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-emas">
                  {category}
                </h3>
                <div className="mt-2 divide-y divide-garis rounded-[12px] border border-garis bg-permukaan px-4">
                  {items.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-krem">
                          {service.name}
                        </p>
                        <p className="text-xs text-abu">
                          {service.duration_min} menit
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-emas">
                        {formatRupiah(service.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Kartu Jam buka (di bawah layanan, jangan dipindah) */}
        <div className="mt-8 rounded-[12px] border-2 border-emas bg-permukaan p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-krem">
              Jam buka
            </h2>
            {isOpenNow ? (
              <span className="inline-flex items-center rounded-full bg-hijau/15 px-3 py-1 text-xs font-semibold text-hijau">
                Buka sekarang
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-merah/15 px-3 py-1 text-xs font-semibold text-merah">
                Tutup
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-sm text-abu">Senin–Sabtu</span>
            <span className="font-heading text-[22px] font-bold text-emas">
              10.00–21.00
            </span>
          </div>

          <div className="my-3 border-t border-garis" />

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-abu">Minggu</span>
            <span className="text-sm font-semibold text-merah">Tutup</span>
          </div>
        </div>
      </section>
        </div>
      </main>
    </>
  );
}
