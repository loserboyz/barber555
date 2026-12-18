"use client";

import { useRouter } from "next/navigation";

type BackLinkProps = {
  fallbackHref?: string;
  label?: string;
  className?: string;
};

export function BackLink({
  fallbackHref = "/",
  label = "Kembali",
  className = "",
}: BackLinkProps) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-krem transition-colors hover:text-emas ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5 shrink-0"
        aria-hidden="true"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
