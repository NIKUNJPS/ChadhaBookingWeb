import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { telHref } from "@/lib/placeholders";
import { Breadcrumbs, Eyebrow, Value } from "@/components/ui/Primitives";
import { OrnamentDivider } from "@/components/ui/Motifs";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "Terms and conditions for staying at Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik.",
  path: "/terms",
});

export default async function TermsPage() {
  const s = await getSiteSettings();
  return (
    <div className="page-plain">
      <article className="container container-narrow legal prose">
        <Breadcrumbs items={[{ name: "Terms & Conditions", path: "/terms" }]} />
        <Eyebrow en="Legal" className="align-start" />
        <h1 className="section-title">Terms &amp; Conditions</h1>
        <OrnamentDivider className="is-left" />
        <p className="muted-p">
          Last updated: <Value v="[Add date]" />
        </p>

        <h2>Booking requests</h2>
        <p>
          Requests submitted through this website are <strong>booking requests</strong>, not confirmed reservations. A booking is confirmed only when the Dharamshala confirms it directly. The booking reference number helps us identify your request.
        </p>
        <p>No online payment is collected on this website.</p>

        <h2>Important timings</h2>
        <ul>
          <li>
            Check-out time: <strong>{s.timings.checkOut}</strong>
          </li>
          <li>
            Main gate closing time: <strong>{s.timings.gateClosing}</strong>
          </li>
          {s.timings.checkIn ? (
            <li>
              Check-in time: <strong>{s.timings.checkIn}</strong>
            </li>
          ) : null}
        </ul>
        <p>Guests are requested to plan their arrival and return accordingly.</p>

        <h2>Conduct within the premises</h2>
        <p>
          The premises include Shree Gopal Krishna Mandir. Guests are requested to maintain a peaceful, respectful and family-friendly atmosphere, and to follow the guidance of the Dharamshala staff and mandir.
        </p>

        <h2>Cancellation &amp; identification</h2>
        <ul>
          <li>
            <strong>Cancellation:</strong> To cancel a booking, please call the Dharamshala on the official number{" "}
            <a href={telHref(s.contact.phone)}>{s.contact.phone}</a>
            {s.contact.altPhone ? (
              <>
                {" "}
                or <a href={telHref(s.contact.altPhone)}>{s.contact.altPhone}</a>
              </>
            ) : null}{" "}
            and share your booking reference number.
          </li>
          <li>
            <strong>Identification:</strong> Two national (government-issued) ID proofs are required at check-in — for example Aadhaar Card, PAN Card, Voter ID, Passport or Driving Licence.
          </li>
        </ul>

        <h2>Website content</h2>
        <p>
          We try to keep information on this website accurate. Details such as facilities and timings may change; please contact the Dharamshala to confirm before your visit.
        </p>
        <p className="muted-p">
          <Value v="[These terms should be reviewed by the owner before publishing.]" />
        </p>
      </article>
    </div>
  );
}
