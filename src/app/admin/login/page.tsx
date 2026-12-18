import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin — 5.55 Barbershop",
  description: "Halaman masuk admin 5.55 Barbershop.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin) {
      redirect("/admin");
    }
  }

  const params = await searchParams;
  const errParam = params.error;
  const initialError =
    errParam === "tautan_tidak_valid"
      ? "Tautan reset password tidak valid atau sudah kedaluwarsa."
      : undefined;

  return (
    <>
      <PageHeader
        showBack
        backFallbackHref="/"
        backLabel="Beranda"
        hideAdminButton
      />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4 py-8">
        <h1 className="font-heading text-2xl font-bold text-krem">
          Selamat datang kembali
        </h1>
        <p className="mt-1 text-sm text-abu">
          Masuk untuk mengelola jadwal booking 5.55 Barbershop.
        </p>

        <AdminLoginForm initialError={initialError} />
      </main>
    </>
  );
}
