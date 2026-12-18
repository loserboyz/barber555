import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { HeaderAuthActions } from "@/components/HeaderAuthActions";

type PageHeaderProps = {
  showBack?: boolean;
  backFallbackHref?: string;
  backLabel?: string;
  title?: string;
  hideAdminButton?: boolean;
  rightSlot?: ReactNode;
  initialLoggedIn?: boolean;
};

export function PageHeader({
  showBack = false,
  backFallbackHref = "/",
  backLabel = "Kembali",
  title,
  hideAdminButton = false,
  rightSlot,
  initialLoggedIn,
}: PageHeaderProps) {
  return (
    <header className="w-full">
      <div className="relative flex w-full items-center justify-between gap-2 px-4 py-3 sm:px-8 lg:px-12">
        <div className="z-10 shrink-0">
          {showBack ? (
            <BackLink fallbackHref={backFallbackHref} label={backLabel} />
          ) : (
            <div className="w-1 sm:w-20" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 sm:absolute sm:left-1/2 sm:-translate-x-1/2">
          {title ? (
            <h1 className="truncate text-center font-heading text-base font-bold text-krem">
              {title}
            </h1>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center"
              aria-label="Beranda 5.55 Barbershop"
            >
              <Image
                src="/logo-gelap.svg"
                alt="5.55 Barbershop"
                width={72}
                height={48}
                priority
                className="h-10 w-auto sm:h-11"
              />
            </Link>
          )}
        </div>

        <div className="z-10 shrink-0">
          {rightSlot ? (
            rightSlot
          ) : !hideAdminButton ? (
            <HeaderAuthActions initialLoggedIn={initialLoggedIn} />
          ) : (
            <div className="w-1 sm:w-20" aria-hidden="true" />
          )}
        </div>
      </div>
      <div className="garis-miring" aria-hidden="true" />
    </header>
  );
}
