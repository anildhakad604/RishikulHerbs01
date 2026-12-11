import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import Script from "next/script";
import jsonLd from "@/lib/jsonld.json";
import { BUSINESS, LP, PACKS, PRODUCT_IMAGE } from "@/lib/site";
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
// Product name, price and image come from lib/site.ts so search/share text always matches the page.
const PRODUCT = LP.LP_PRODUCT_NAME;
const PRICE = PACKS[0].price.toLocaleString("en-IN");
const OG_IMAGE = `${SITE}${PRODUCT_IMAGE}`;
const TITLE = `${PRODUCT} | VigorKing Power Oil + Power Capsule | ${BRAND}`;
const DESCRIPTION = `Buy ${PRODUCT} — VigorKing Power Oil (15 ml) + VigorKing Power Capsule (30 capsules) by ${BRAND}. 100% Ayurvedic, made with natural herbs like Ashwagandha, Shilajit, Safed Musli, Kaunch Beej and Shatavari. Packs from ₹${PRICE} (1-month course). Cash on Delivery & free shipping across India.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "Rishikul VigorKing Combo, VigorKing Power Oil, VigorKing Power Capsule, RishiKul Herbs, ayurvedic stamina capsule, ashwagandha shilajit safed musli, ayurvedic oil for men, herbal wellness combo, COD ayurvedic product",
  robots: "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
  authors: [{ name: BRAND }],
  alternates: {
    canonical: `${SITE}/`,
    languages: { hi: `${SITE}/`, en: `${SITE}/`, "x-default": `${SITE}/` },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE}/`,
    siteName: BRAND,
    locale: "hi_IN",
    alternateLocale: ["en_IN"],
    images: [
      {
        url: OG_IMAGE,
        width: 1254,
        height: 1254,
        alt: `${PRODUCT} - VigorKing Power Oil + Power Capsule by ${BRAND}`,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: `VigorKing Power Oil + Power Capsule. 100% Ayurvedic. From ₹${PRICE}. COD Available Pan-India.`,
    images: [{ url: OG_IMAGE, alt: `${PRODUCT} by ${BRAND}` }],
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
    "product:price:amount": String(PACKS[0].price),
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
