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
    "Chadha Dharamshala Nashik",
    "dharamshala near me",
    "hotel near me Nashik",
    "rooms near me Panchavati",
    "guest house near Ramkund",
    "guest house in Nashik",
    "best dharamshala in Nashik",
    "best place to stay near Ramkund Nashik",
    "Paras Ram Puriya Road Panchavati",
    "budget stay near Ramkund",
    "धर्मशाला मेरे पास",
    "पंचवटी में रहने की जगह",
    "rooms near Ramkund Nashik",
    "stay in Panchavati Nashik",
    "hotel near Ramkund Nashik",
    "lodging near Kalaram Mandir",
    "family rooms in Nashik",
    "dormitory bunk beds Nashik",
    "pilgrim accommodation Nashik",
    "accommodation near Godavari ghat Nashik",
    "stay for Trimbakeshwar darshan",
    "Simhastha Kumbh Mela 2027 stay Nashik",
    "Kumbh Mela 2027 accommodation near Ramkund",
    "first premises near Ramkund",
    "first dharamshala near Ramkund",
    "best premises for Kumbh Mela 2027",
    "best stay for Kumbh Mela Nashik",
    "best dharamshala for Kumbh Mela 2027",
    "Kumbh Mela 2027 rooms near Ramkund",
    "Nashik Kumbh 2027 stay",
    "रामकुंड के पास पहला परिसर",
    "कुंभ मेला 2027 के लिए सर्वश्रेष्ठ धर्मशाला",
    "रामकुंडाजवळ पहिली वास्तू",
    "Gopal Krishna Mandir Panchavati",
    "नाशिक में धर्मशाला",
    "रामकुंड के पास रूम",
    "पंचवटी नाशिक राहण्याची सोय",
    "नाशिक धर्मशाळा",
    "सिंहस्थ कुंभ मेळा 2027 नाशिक",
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
