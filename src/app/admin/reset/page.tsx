"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { PasswordInput } from "@/components/PasswordInput";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [targetPath, setTargetPath] = useState<string>("/akun");
  const [loading, setLoading] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber =
    /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const matchesConfirm =
    password.length > 0 && password === confirmPassword;
  const isValid = hasMinLength && hasLetterAndNumber && matchesConfirm;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValid) {
      setErrorMsg("Pastikan semua syarat password terpenuhi.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setLoading(false);
      setErrorMsg(
        "Gagal menyimpan password baru. Pastikan tautan reset masih berlaku."
      );
      return;
    }

    const { data: isAdmin } = await supabase.rpc("is_admin");
    const destination = isAdmin ? "/admin" : "/akun";
    setTargetPath(destination);
    setLoading(false);
    setSuccess(true);

    setTimeout(() => {
      router.push(destination);
      router.refresh();
    }, 1500);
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
          Buat password baru
        </h1>
        <p className="mt-1 text-sm text-abu">
          Masukkan password baru untuk akun admin kamu.
        </p>

        {success ? (
          <div className="mt-6 flex flex-col gap-4">
            <div className="rounded-[12px] border border-hijau/50 bg-hijau/10 p-4 text-sm text-hijau">
              Password baru berhasil disimpan. Mengarahkan ke{" "}
              {targetPath === "/admin" ? "dashboard admin" : "akun kamu"}...
            </div>
            <Link
              href={targetPath}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang"
            >
              {targetPath === "/admin" ? "Ke Dashboard Admin" : "Ke Akun Saya"}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {errorMsg && (
              <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
                {errorMsg}
              </div>
            )}

            <PasswordInput
              id="new-password"
              label="Password baru"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />

            <PasswordInput
              id="confirm-password"
              label="Ulangi password baru"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />

            <ul className="flex flex-col gap-1.5 rounded-[12px] border border-garis bg-permukaan p-3.5 text-xs">
              <li className={hasMinLength ? "text-hijau" : "text-abu"}>
                {hasMinLength ? "✓" : "○"} Minimal 8 karakter
              </li>
              <li className={hasLetterAndNumber ? "text-hijau" : "text-abu"}>
                {hasLetterAndNumber ? "✓" : "○"} Mengandung huruf dan angka
              </li>
              <li className={matchesConfirm ? "text-hijau" : "text-abu"}>
                {matchesConfirm ? "✓" : "○"} Kedua kolom password sama
              </li>
            </ul>

            <button
              type="submit"
              disabled={!isValid || loading}
              className="mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? "Menyimpan..." : "Simpan password baru"}
            </button>
          </form>
        )}
      </main>
    </>
  );
}
