import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";

type PageHeaderProps = {
  showBack?: boolean;
  backFallbackHref?: string;
  title?: string;
};

export function PageHeader({
  showBack = false,
  backFallbackHref = "/",
  title,
}: PageHeaderProps) {
  return (
    <header className="w-full">
      <div className="grid w-full grid-cols-3 items-center px-4 py-3 sm:px-8 lg:px-12">
        <div className="justify-self-start">
          {showBack ? <BackLink fallbackHref={backFallbackHref} /> : null}
        </div>

        <div className="justify-self-center">
          {title ? (
            <h1 className="font-heading text-base font-bold text-krem">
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
                className="h-11 w-auto"
              />
            </Link>
          )}
        </div>

        <div className="justify-self-end">
          <Link
            href="/admin"
            className="inline-flex h-[44px] min-h-[44px] items-center gap-1.5 rounded-[10px] border-2 border-emas px-3 text-sm font-semibold text-emas transition-colors hover:bg-emas hover:text-arang"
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
      </div>
      <div className="garis-miring" aria-hidden="true" />
    </header>
  );
}
