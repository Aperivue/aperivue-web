import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";
import { notFound } from "next/navigation";
import RecentSync from "@/components/rads/RecentSync";
import { recentCss, recentScript } from "@/lib/rads/recent";
import { RADS_REGISTRY } from "@/lib/rads/registry";
import { hasLocale } from "./dictionaries";
import "../globals.css";

const GA_ID = "G-69BL25N2TL";

// Only the Latin part is preloaded. The browser fetches the Korean parts a page needs.
const plexSansKr = IBM_Plex_Sans_KR({
  variable: "--font-plex-sans-kr",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: "400",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Aperivue — Medical AI Tools & Research",
    template: "%s | Aperivue",
  },
  description:
    "Aperivue builds intelligent tools for radiology and medical imaging. RADS scoring, AI-powered diagnostics, and research content.",
  metadataBase: new URL("https://aperivue.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon-180.png",
  },
  openGraph: {
    siteName: "Aperivue",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
};

const RADS_SLUGS = RADS_REGISTRY.map((r) => r.slug);

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Aperivue",
  url: "https://aperivue.com",
  logo: "https://aperivue.com/favicon-512.png",
  sameAs: [
    "https://github.com/aperivue",
    "https://youtube.com/@scrubcode",
    "https://www.linkedin.com/company/aperivue",
  ],
};

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ko" }];
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${plexSansKr.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: recentCss(RADS_SLUGS) }} />
        <script dangerouslySetInnerHTML={{ __html: recentScript(RADS_SLUGS) }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <RecentSync slugs={RADS_SLUGS} />
        {children}
      </body>
    </html>
  );
}
