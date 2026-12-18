"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PasswordInput } from "@/components/PasswordInput";

export function AdminLoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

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

    const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
    if (rpcError || !isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      setErrorMsg("Akun ini tidak memiliki akses admin.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {errorMsg && (
        <div className="rounded-[12px] border border-merah/50 bg-merah/10 p-3.5 text-sm text-merah">
          {errorMsg}
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-sm font-medium text-krem"
        >
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@555barbershop.id"
          autoComplete="email"
          required
          className="min-h-[44px] w-full rounded-[10px] border-2 border-garis bg-permukaan px-3.5 text-sm text-krem placeholder:text-abu/70 focus:border-emas focus:outline-none"
        />
      </div>

      <PasswordInput
        id="admin-password"
        label="Password"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
      />

      <div className="flex items-center justify-between gap-2">
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-abu">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-garis bg-permukaan accent-emas"
          />
          <span>Ingat saya</span>
        </label>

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
        className="mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-emas px-6 font-heading text-sm font-bold text-arang transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Memproses..." : "Masuk"}
      </button>

      <div className="mt-2 text-center">
        <Link
          href="/booking"
          className="inline-flex min-h-[44px] items-center text-sm text-abu transition-colors hover:text-krem"
        >
          Booking tanpa login
        </Link>
      </div>
    </form>
  );
}
