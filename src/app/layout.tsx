import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";
import "./sections.css";
import "./devotional.css";
import { Header } from "@/components/layout/Header";
import { Footer, MobileActionBar } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { PeacockTransition } from "@/components/layout/PeacockTransition";
import { JsonLd } from "@/components/ui/Primitives";
import { getActiveAnnouncement, getSiteSettings } from "@/lib/cms";
import { phoneHref } from "@/lib/placeholders";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, siteJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const devaSans = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600"],
  variable: "--font-deva",
  display: "swap",
});
const devaSerif = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["500", "600", "700"],
  variable: "--font-deva-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: "%s | Chadha Dharamshala, Nashik" },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Shree Ganeshdas Gopaldas Chadha Dharamshala",
  keywords: [
    "Dharamshala in Nashik",
    "Nashik Dharamshala",
    "Chadha Dharamshala",
    "Shree Ganeshdas Gopaldas Chadha Dharamshala",
    "Shree Gopal Krishna Mandir Nashik",
    "rooms in Nashik",
    "stay near temple Nashik",
    "Shah Stores Nashik",
    "धर्मशाला नाशिक",
    "Dharamshala near Ramkund",
    "Dharamshala in Panchavati Nashik",
    "Bhagwat Saptah venue Nashik",
    "stay near Kalaram Mandir",
    "रामकुंड पंचवटी धर्मशाला",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Shree Ganeshdas Gopaldas Chadha Dharamshala",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#43271C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcement] = await Promise.all([getSiteSettings(), getActiveAnnouncement()]);

  return (
    <html
      lang="en-IN"
      className={`${display.variable} ${body.variable} ${devaSans.variable} ${devaSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Enables reveal animations only when JS runs — content is always visible without JS. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Header
          nameEn={settings.name.en}
          nameHi={settings.name.hi}
          phoneHref={phoneHref(settings.contact)}
          announcement={announcement}
          checkOut={settings.timings.checkOut}
          gateClosing={settings.timings.gateClosing}
        />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer settings={settings} />
        <MobileActionBar settings={settings} />
        <MotionProvider />
        <PeacockTransition />
        <JsonLd data={siteJsonLd(settings)} />
      </body>
    </html>
  );
}
