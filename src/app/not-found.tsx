import Link from "next/link";
import { Lotus } from "@/components/ui/Motifs";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function NotFound() {
  return (
    <SiteChrome>
      <div className="page-plain not-found bg-jaali">
        <div className="container container-narrow center">
          <Lotus size={80} className="gold" />
          <p className="hi-display not-found-hi" lang="hi">
            क्षमा करें, यह पृष्ठ नहीं मिला
          </p>
          <h1 className="section-title">This page could not be found</h1>
          <p className="lead">The page you are looking for may have moved. Let us guide you back.</p>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <Link href="/home" className="btn btn-primary">
              Go to Home
            </Link>
            <Link href="/book" className="btn btn-accent">
              Book a Room
            </Link>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
