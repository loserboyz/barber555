import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "5.55 Barbershop — Pas Waktunya, Pas Gayanya.",
  description:
    "Barbershop modern dengan booking jadwal online. Pas Waktunya, Pas Gayanya.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-arang text-krem">
        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="mt-8 w-full">
          <div className="garis-miring" aria-hidden="true" />
          <div className="mx-auto w-full max-w-[440px] px-4 py-6 text-center text-xs text-abu">
            5.55 Barbershop · demo fiktif untuk tugas
          </div>
        </footer>
      </body>
    </html>
  );
}

