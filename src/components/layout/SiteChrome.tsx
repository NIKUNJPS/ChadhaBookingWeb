import { Header } from "@/components/layout/Header";
import { Footer, MobileActionBar } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { PeacockTransition } from "@/components/layout/PeacockTransition";
import { JsonLd } from "@/components/ui/Primitives";
import { getActiveAnnouncement, getSiteSettings } from "@/lib/cms";
import { phoneHref } from "@/lib/placeholders";
import { siteJsonLd } from "@/lib/seo";

/** Header, footer, mobile action bar and site-wide JSON-LD for every public page (not /admin). */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [settings, announcement] = await Promise.all([getSiteSettings(), getActiveAnnouncement()]);

  return (
    <>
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
    </>
  );
}
