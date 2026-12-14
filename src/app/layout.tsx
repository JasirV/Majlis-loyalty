import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

import { LocaleProvider } from "@/i18n/locale-context";
import { getServerI18n } from "@/i18n/server";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-noto-arabic",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return {
    title: {
      default: t.common.brand,
      template: `%s | ${t.common.brand}`,
    },
    description: `${t.common.brand} — ${t.home.title}.`,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dir } = getServerI18n();

  return (
    <html lang={locale} dir={dir}>
      <body
        className={`${cormorant.variable} ${inter.variable} ${notoSansArabic.variable}`}
      >
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
