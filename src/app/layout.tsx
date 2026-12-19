import { getMachines } from "@/lib/machines";
import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import Script from "next/script";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingWA } from "@/components/layout/floating-wa";
import { WhatsAppClickTracker } from "@/components/whatsapp-click-tracker";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { site } from "@/lib/site";
import "./globals.css";

// General Sans (Fontshare, ITF Free Font License) — self-hosted.
const general = localFont({
  src: [
    { path: "../fonts/GeneralSans-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/GeneralSans-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/GeneralSans-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-general",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: "Mesin Paving Block K500 & Batako Hidrolik | CV Multi Baja Technic",
    template: "%s | Multi Baja Technic",
  },
  description: site.description,
  keywords: [
    "mesin paving block",
    "mesin cetak paving",
    "mesin batako",
    "mesin press paving hidrolik",
    "jual mesin paving block",
    "mesin paving block Mojokerto",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Mesin Paving Block — CV Multi Baja Technic",
    images: [{ url: "/brand/yard.webp" }],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f1ece3",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  url: site.domain,
  telephone: `+${site.phoneRaw}`,
  email: site.email,
  image: `${site.domain}/brand/logo.webp`,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: "Puri, Mojokerto",
    addressRegion: site.address.region,
    addressCountry: "ID",
  },
  areaServed: "ID",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const machines = (await getMachines()).map(({ slug, code, nickname }) => ({ slug, code, nickname }));
  return (
    <html lang="id" className={general.variable}>
      <head>
        {process.env.NODE_ENV === "production" && (
          <Script id="microsoft-clarity" strategy="beforeInteractive">
            {`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "zveusq6kmp");`}
          </Script>
        )}
      </head>
      <body>
        <a
          href="#konten"
          className="sr-only z-[90] bg-accent px-4 py-2 font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Lewati ke konten
        </a>
        <SmoothScroll />
        <Header />
        <main id="konten">{children}</main>
        <Footer machines={machines} />
        <FloatingWA machines={machines} />
        <WhatsAppClickTracker />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <Analytics />
      </body>
      {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId={site.gaId} />}
    </html>
  );
}
