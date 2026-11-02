import { SiteChrome } from "@/components/layout/SiteChrome";

/** Public website pages. The (site) folder only groups routes — it does not appear in URLs. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
