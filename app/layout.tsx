import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import Script from "next/script";
import jsonLd from "@/lib/jsonld.json";
import { BUSINESS } from "@/lib/site";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const SITE = BUSINESS.SITE_URL;
const BRAND = BUSINESS.NAME;
const OG_IMAGE = `${SITE}/images/og-sutra-gold.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: `SUTRA GOLD+ | Best Ayurvedic Supplement for Men | Stamina, Vitality & Strength | ${BRAND}`,
  description:
    "Buy SUTRA GOLD+ - India's premium Ayurvedic men's wellness supplement with 18+ powerful herbs including Shilajit, Ashwagandha & Safed Musli. GMP Certified, 100% Natural, Zero Side Effects. COD Available. Price ₹999. Free Shipping Pan-India. Supports stamina, energy & testosterone balance naturally.",
  keywords:
    "ayurvedic supplement for men, best stamina booster India, shilajit ashwagandha capsules, men vitality supplement, SUTRA GOLD+, RishiKul Herbs, GMP certified herbal supplement, COD ayurvedic supplement, natural testosterone booster India, ayurvedic medicine for men, herbal capsules men, safed musli supplement",
  robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  authors: [{ name: BRAND }],
  alternates: {
    canonical: `${SITE}/`,
    languages: { hi: `${SITE}/`, en: `${SITE}/`, "x-default": `${SITE}/` },
  },
  openGraph: {
    title: `SUTRA GOLD+ | Best Ayurvedic Supplement for Men | ${BRAND}`,
    description:
      "SUTRA GOLD+ — 18+ Powerful Ayurvedic Herbs. Shilajit, Ashwagandha, Safed Musli. GMP Certified. 100% Natural. Zero Side Effects. Price ₹999. COD Available across India. Supports stamina, vitality & energy naturally.",
    url: `${SITE}/`,
    siteName: BRAND,
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `SUTRA GOLD+ - Premium Ayurvedic Supplement for Men by ${BRAND}`,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `SUTRA GOLD+ | Best Ayurvedic Supplement for Men | ${BRAND}`,
    description: "18+ Powerful Ayurvedic Herbs — Shilajit, Ashwagandha, Safed Musli. GMP Certified. ₹999. COD Available Pan-India.",
    images: [{ url: OG_IMAGE, alt: `SUTRA GOLD+ Ayurvedic Supplement by ${BRAND}` }],
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  other: {
    language: "Hindi, English",
    "og:type": "product",
    "product:price:amount": "999",
    "product:price:currency": "INR",
    "product:availability": "in stock",
    "product:brand": BRAND,
    "product:category": "Ayurvedic Supplement",
    "product:condition": "new",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Optional analytics: set NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXX) in .env.local to enable.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi" prefix="og: https://ogp.me/ns#" className={`${dmSans.variable} ${playfair.variable}`}>
      <head>
        {jsonLd.map((schema, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        ))}
      </head>
      <body>
        {children}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
