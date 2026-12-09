import "@dukkani/ui/styles/globals.css";

import {
  getTextDirection,
  LOCALES,
  type Locale,
} from "@dukkani/common/schemas/constants";
import type { StorePublicOutput } from "@dukkani/common/schemas/store/output";
import { isStoreSelectorEnabled } from "@dukkani/env";
import { Analytics } from "@dukkani/ui/components/analytics";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata, Viewport } from "next";
import { Cairo, Inter } from "next/font/google";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Providers } from "@/components/layout/providers";
import { StoreFooter } from "@/components/layout/store-footer";
import { StoreHeader } from "@/components/layout/store-header";
import { StoreSelector } from "@/components/layout/store-selector";
import { StoreSelectorBubble } from "@/components/layout/store-selector-bubble";
import { env } from "@/env";
import { handleAPIError } from "@/shared/api/error-handler";
import { getQueryClient, orpc } from "@/shared/api/orpc";
import { appConstants } from "@/shared/config/constants";
import { getStoreSlug } from "@/shared/lib/store/slug-retrieval.util";

const inter = Inter({
  variable: "--font-sans-latin",
  subsets: ["latin"],
});

const cairo = Cairo({
  variable: "--font-sans-arabic",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dukkani Storefront",
  description: "Storefront powered by Dukkani",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
  setRequestLocale(lang);
  const messages = await getMessages();

  const headersList = await headers();
  const host = headersList.get("host");
  const cookieStore = await cookies();
  const storeSlug = getStoreSlug(host, cookieStore);

  const queryClient = getQueryClient();
  let store: StorePublicOutput | null = null;

  if (storeSlug) {
    try {
      await queryClient.prefetchQuery(
        orpc.store.getBySlugPublic.queryOptions({
          input: { slug: storeSlug },
        }),
      );

      const storeData = queryClient.getQueryData(
        orpc.store.getBySlugPublic.queryKey({ input: { slug: storeSlug } }),
      );

      if (storeData) {
        store = storeData;
      }
    } catch (error) {
      handleAPIError(error);
    }
  }

  if (!store) {
    if (isStoreSelectorEnabled(process.env)) {
      return (
        <html
          lang={lang}
          dir={getTextDirection(lang)}
          className={`${inter.variable} ${cairo.variable}`}
          suppressHydrationWarning
        >
          <body className="antialiased" suppressHydrationWarning>
            <StoreSelector locale={lang} messages={messages} />
          </body>
        </html>
      );
    }
    return notFound();
  }

  return (
    <html
      lang={lang}
      dir={getTextDirection(lang)}
      className={`${inter.variable} ${cairo.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased" suppressHydrationWarning>
        <Providers locale={lang} messages={messages} storeSlug={store.slug}>
          <HydrationBoundary state={dehydrate(queryClient)}>
            <div className="min-h-screen overflow-x-hidden bg-background">
              <StoreHeader store={store} />
              <div style={{ height: appConstants.STORE_HEADER_HEIGHT }} />
              <main>{children}</main>
              <StoreFooter />
            </div>
          </HydrationBoundary>
          {isStoreSelectorEnabled(process.env) && (
            <StoreSelectorBubble locale={lang} />
          )}
        </Providers>
        <Analytics
          url={env.NEXT_PUBLIC_UMAMI_URL}
          websiteId={env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
        />
      </body>
    </html>
  );
}
