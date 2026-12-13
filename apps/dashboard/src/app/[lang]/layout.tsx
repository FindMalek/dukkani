import "@dukkani/ui/styles/globals.css";

import {
  getTextDirection,
  LOCALES,
  type Locale,
} from "@dukkani/common/schemas/constants";
import { Analytics } from "@dukkani/ui/components/analytics";
import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import { getMessages } from "next-intl/server";
import Providers from "@/components/layout/providers";
import { env } from "@/env";

const inter = Inter({
  variable: "--font-sans-latin",
  subsets: ["latin"],
});

const cairo = Cairo({
  variable: "--font-sans-arabic",
  subsets: ["arabic", "latin"],
  display: "swap",
});

// Distinct favicon per environment so local/preview tabs are easy to tell
// apart from prod.
function getFaviconPath(): string {
  if (process.env.VERCEL_ENV === "preview") {
    return "/favicon/favicon-preview.svg";
  }
  if (process.env.VERCEL_ENV === "production") {
    return "/favicon/favicon.svg";
  }
  return "/favicon/favicon-local.svg";
}

export const metadata: Metadata = {
  title: "Dukkani Dashboard",
  icons: { icon: getFaviconPath() },
  description: "Dukkani Business Management Dashboard",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Dukkani",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = (await params) as { lang: Locale };
  const messages = await getMessages();

  return (
    <html
      lang={lang}
      dir={getTextDirection(lang)}
      className={`${inter.variable} ${cairo.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased" suppressHydrationWarning>
        <Providers locale={lang} messages={messages}>
          {children}
        </Providers>
        <Analytics
          url={env.NEXT_PUBLIC_UMAMI_URL}
          websiteId={env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
        />
      </body>
    </html>
  );
}
