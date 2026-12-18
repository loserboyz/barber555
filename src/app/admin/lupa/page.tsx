"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg("Masukkan alamat email terlebih dahulu.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset`,
    });
    setLoading(false);

    if (error) {
      setErrorMsg("Gagal mengirim tautan reset. Periksa kembali email kamu.");
      return;
    }

    setSent(true);
  }

  return (
    <>
      <PageHeader
        showBack
        backFallbackHref="/admin/login"
        hideAdminButton
      />

      <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-4 py-8">
        <h1 className="font-heading text-2xl font-bold text-krem">
          Lupa password?
        </h1>
        <p className="mt-1 text-sm text-abu">
          Masukkan email admin untuk menerima tautan pengaturan ulang password.
        </p>

        {sent ? (
          <div className="mt-6 rounded-[12px] border border-hijau/50 bg-hijau/10 p-4 text-sm text-hijau">
            Tautan terkirim. Cek kotak masuk (dan folder spam).
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {errorMsg && (
              <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-sm font-medium text-krem"
              >
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@555barbershop.id"
                autoComplete="email"
                required
                className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Mengirim..." : "Kirim tautan reset"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
