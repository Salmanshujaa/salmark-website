 
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import "./globals.css";

export const metadata: Metadata = {
  title: "SALMARK Wholesale Platform",
  description: "SALMARK B2B Wholesale Platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={direction}>
      <body
        className="
          bg-[#faf9f6]
          text-[#222]
        "
      >
        {children}
      </body>
    </html>
  );
}
 
