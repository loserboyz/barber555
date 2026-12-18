import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import {
  BookingFlow,
  type BookingBarber,
  type BookingService,
} from "@/components/BookingFlow";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking — 5.55 Barbershop",
  description:
    "Pilih layanan, tukang cukur, hari, dan jam potong rambut di 5.55 Barbershop.",
};

export default async function BookingPage() {
  const [supabase, cookieStore] = await Promise.all([
    createClient(),
    cookies(),
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isGuest = cookieStore.get("tamu")?.value === "1";

  if (!user && !isGuest) {
    redirect("/masuk?next=/booking");
  }

  const [servicesResult, barbersResult] = await Promise.all([
    supabase
      .from("services")
      .select("id, category, name, price, duration_min")
      .eq("is_active", true)
      .order("id"),
    supabase.rpc("list_barbers"),
  ]);

  const services = (servicesResult.data ?? []) as BookingService[];
  const barbers = (barbersResult.data ?? []) as BookingBarber[];
  const initialName =
    typeof user?.user_metadata?.nama === "string"
      ? user.user_metadata.nama
      : "";
  const initialPhone =
    typeof user?.user_metadata?.phone === "string"
      ? user.user_metadata.phone.replace(/\D/g, "")
      : "";

  const hasError = Boolean(servicesResult.error || barbersResult.error);

  return (
    <>
      <PageHeader
        showBack
        backFallbackHref="/"
        title="Booking"
        initialLoggedIn={Boolean(user)}
      />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4">
        {hasError ? (
          <div className="mt-6 rounded-[12px] border border-merah/50 bg-merah/10 p-4 text-sm text-merah">
            Gagal memuat data layanan atau tukang cukur. Silakan muat ulang
            halaman.
          </div>
        ) : (
          <BookingFlow
            services={services}
            barbers={barbers}
            initialName={initialName}
            initialPhone={initialPhone}
          />
        )}
      </main>
    </>
  );
}
