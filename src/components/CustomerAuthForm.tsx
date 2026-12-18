"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/PasswordInput";
import { sanitizeNextPath } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type AuthTab = "masuk" | "daftar";

export function CustomerAuthForm({
  nextPath = null,
}: {
  nextPath?: string | null;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const safeNext = sanitizeNextPath(nextPath);

  const [tab, setTab] = useState<AuthTab>("masuk");
  const [nama, setNama] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber =
    /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const matchesConfirm =
    password.length > 0 && password === confirmPassword;
  const isRegisterPasswordValid =
    hasMinLength && hasLetterAndNumber && matchesConfirm;

  function switchTab(nextTab: AuthTab) {
    setTab(nextTab);
    setErrorMsg(null);
    setInfoMsg(null);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      setLoading(false);
      setErrorMsg("Email atau password salah.");
      return;
    }

    if (safeNext) {
      router.push(safeNext);
      router.refresh();
      return;
    }

    const { data: isAdmin } = await supabase.rpc("is_admin");
    router.push(isAdmin ? "/admin" : "/akun");
    router.refresh();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedName = nama.trim();
    const cleanPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setErrorMsg("Nama harus diisi antara 2 sampai 60 karakter.");
      return;
    }
    if (!/^[0-9]{9,15}$/.test(cleanPhone)) {
      setErrorMsg("Nomor WhatsApp harus berupa angka 9–15 digit.");
      return;
    }
    if (!trimmedEmail) {
      setErrorMsg("Email wajib diisi.");
      return;
    }
    if (!isRegisterPasswordValid) {
      setErrorMsg("Pastikan semua syarat password terpenuhi.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          nama: trimmedName,
          phone: cleanPhone,
        },
      },
    });
    setLoading(false);

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already exists")) {
        setErrorMsg("Email sudah terdaftar. Silakan masuk di tab Masuk.");
      } else {
        setErrorMsg("Gagal mendaftar. Periksa kembali data kamu.");
      }
      return;
    }

    if (data.session) {
      router.push(safeNext ?? "/akun");
      router.refresh();
      return;
    }

    setInfoMsg(
      "Akun berhasil dibuat. Silakan cek email untuk konfirmasi lalu masuk."
    );
  }

  return (
    <div className="mt-6">
      {/* Tab Masuk / Daftar */}
      <div className="grid grid-cols-2 gap-2 rounded-[12px] border border-garis bg-permukaan p-1">
        <button
          type="button"
          onClick={() => switchTab("masuk")}
          className={`min-h-[44px] rounded-[10px] font-heading text-sm font-bold transition-colors ${
            tab === "masuk"
              ? "bg-emas text-arang"
              : "text-abu hover:text-krem"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => switchTab("daftar")}
          className={`min-h-[44px] rounded-[10px] font-heading text-sm font-bold transition-colors ${
            tab === "daftar"
              ? "bg-emas text-arang"
              : "text-abu hover:text-krem"
          }`}
        >
          Daftar
        </button>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
          {errorMsg}
        </div>
      )}

      {infoMsg && (
        <div className="mt-4 rounded-[12px] border border-hijau/50 bg-hijau/10 p-3.5 text-sm text-hijau">
          {infoMsg}
        </div>
      )}

      {tab === "masuk" ? (
        <form onSubmit={handleLogin} className="mt-5 flex flex-col gap-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              required
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
          </div>

          <PasswordInput
            id="login-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />

          <div className="flex justify-end">
            <Link
              href="/admin/lupa"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-emas hover:underline"
            >
              Lupa password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="mt-5 flex flex-col gap-4">
          <div>
            <label
              htmlFor="reg-nama"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Nama
            </label>
            <input
              id="reg-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap atau panggilan"
              maxLength={60}
              autoComplete="name"
              required
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Nomor WhatsApp
            </label>
            <input
              id="reg-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="081234567890"
              maxLength={15}
              autoComplete="tel"
              required
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
            <p className="mt-1 text-xs text-abu">Hanya angka, 9–15 digit</p>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-sm font-medium text-krem"
            >
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              required
              className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
            />
          </div>

          <PasswordInput
            id="reg-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
          />

          <PasswordInput
            id="reg-confirm-password"
            label="Ulangi password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />

          <ul className="flex flex-col gap-1.5 rounded-[12px] border border-garis bg-permukaan p-3.5 text-xs">
            <li className={hasMinLength ? "text-hijau" : "text-abu"}>
              {hasMinLength ? "✓" : "○"} Minimal 8 karakter
            </li>
            <li className={hasLetterAndNumber ? "text-hijau" : "text-abu"}>
              {hasLetterAndNumber ? "✓" : "○"} Ada huruf dan angka
            </li>
            <li className={matchesConfirm ? "text-hijau" : "text-abu"}>
              {matchesConfirm ? "✓" : "○"} Kedua kolom password sama
            </li>
          </ul>

          <button
            type="submit"
            disabled={loading || !isRegisterPasswordValid}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? "Mendaftar..." : "Daftar"}
          </button>

          <div className="flex justify-end">
            <Link
              href="/admin/lupa"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-emas hover:underline"
            >
              Lupa password?
            </Link>
          </div>
        </form>
      )}

      <div className="mt-6 border-t border-garis pt-5 text-center">
        <a
          href={`/masuk/tamu?next=${encodeURIComponent(safeNext ?? "/booking")}`}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] border border-garis px-6 text-sm font-semibold text-krem transition-colors hover:border-emas hover:text-emas"
        >
          Lanjut tanpa akun
        </a>
        <p className="mt-2 text-xs text-abu">
          Booking tidak tersimpan di akun
        </p>
      </div>
    </div>
  );
}
