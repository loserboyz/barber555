"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type HeaderAuthActionsProps = {
  initialLoggedIn?: boolean;
};

export function HeaderAuthActions({
  initialLoggedIn,
}: HeaderAuthActionsProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(
    initialLoggedIn ?? false
  );
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    if (initialLoggedIn === undefined) {
      supabase.auth.getUser().then(({ data }) => {
        if (active) setIsLoggedIn(Boolean(data.user));
      });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setIsLoggedIn(Boolean(session?.user));
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [initialLoggedIn, supabase]);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setLoggingOut(false);
    router.push("/");
    router.refresh();
  }

  if (isLoggedIn) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/akun"
          className="inline-flex h-[44px] min-h-[44px] items-center rounded-[10px] border-2 border-emas px-2.5 text-xs font-semibold text-emas transition-colors hover:bg-emas hover:text-arang sm:px-3 sm:text-sm"
        >
          Akun saya
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex h-[44px] min-h-[44px] items-center rounded-[10px] border border-garis px-2.5 text-xs font-medium text-abu transition-colors hover:border-merah hover:text-merah disabled:opacity-50 sm:px-3 sm:text-sm"
        >
          {loggingOut ? "..." : "Keluar"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/masuk"
        className="inline-flex h-[44px] min-h-[44px] items-center rounded-[10px] border border-garis px-2.5 text-xs font-medium text-krem transition-colors hover:border-emas hover:text-emas sm:px-3 sm:text-sm"
      >
        Masuk
      </Link>
      <Link
        href="/admin"
        className="inline-flex h-[44px] min-h-[44px] items-center gap-1.5 rounded-[10px] border-2 border-emas px-2.5 text-xs font-semibold text-emas transition-colors hover:bg-emas hover:text-arang sm:px-3 sm:text-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        </svg>
        <span>Admin</span>
      </Link>
    </div>
  );
}
