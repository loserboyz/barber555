import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CustomerAuthForm } from "@/components/CustomerAuthForm";
import { PageHeader } from "@/components/PageHeader";
import { sanitizeNextPath } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk atau Daftar — 5.55 Barbershop",
  description: "Masuk atau buat akun pelanggan 5.55 Barbershop.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function MasukPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = sanitizeNextPath(rawNext);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    if (nextPath) {
      redirect(nextPath);
    }
    const { data: isAdmin } = await supabase.rpc("is_admin");
    redirect(isAdmin ? "/admin" : "/akun");
  }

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
          Akun 5.55
        </h1>
        <p className="mt-1 text-sm text-abu">
          Masuk atau daftar untuk menyimpan dan melihat riwayat booking kamu.
        </p>

        <CustomerAuthForm nextPath={nextPath} />
      </main>
    </>
  );
}
