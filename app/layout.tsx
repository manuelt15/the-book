import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { dict, getLocale } from "@/lib/i18n";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// El título de la pestaña sale del diccionario y cambia con el idioma.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return {
    title: dict(locale).meta.title,
    description: "Buy-ins, rebuys and cash-outs for a home game, settled to the cent.",
  };
}

// El idioma sale de una cookie, así que el segmento puede bloquear en servidor.
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas text-ink">{children}</body>
    </html>
  );
}
