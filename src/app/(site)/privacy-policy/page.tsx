import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs, Eyebrow, Value } from "@/components/ui/Primitives";
import { OrnamentDivider } from "@/components/ui/Motifs";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "Privacy policy of Shree Ganeshdas Gopaldas Chadha Dharamshala, Nashik.",
  path: "/privacy-policy",
});

export default async function PrivacyPage() {
  const s = await getSiteSettings();
  return (
    <div className="page-plain">
      <article className="container container-narrow legal prose">
        <Breadcrumbs items={[{ name: "Privacy Policy", path: "/privacy-policy" }]} />
        <Eyebrow en="Legal" className="align-start" />
        <h1 className="section-title">Privacy Policy</h1>
        <OrnamentDivider className="is-left" />
        <p className="muted-p">
          Last updated: <Value v="[Add date]" />
        </p>
        <p>
          {s.name.en} (&ldquo;the Dharamshala&rdquo;, &ldquo;we&rdquo;) respects your privacy. This page explains what information we collect through this website and how we use it.
        </p>
        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Booking requests:</strong> check-in and check-out dates, number of guests and rooms, your name, mobile number and any special request you choose to share.
          </li>
          <li>
            <strong>Contact messages:</strong> your name, mobile number and message.
          </li>
          <li>
            <strong>Technical data:</strong> basic information your browser sends automatically (such as IP address), used only for security and to prevent misuse.
          </li>
        </ul>
        <h2>How we use your information</h2>
        <ul>
          <li>To respond to your booking request or enquiry and to confirm availability. Request details are sent to the Dharamshala's own phone numbers by SMS / WhatsApp for this purpose.</li>
          <li>To contact you about your stay.</li>
          <li>To keep the website secure.</li>
        </ul>
        <p>We do not sell or rent your personal information. We do not collect payment details on this website.</p>
        <h2>Retention</h2>
        <p>
          We keep booking and contact records only as long as needed for the purposes above or as required by law. <Value v="[Add retention period if any]" />
        </p>
        <h2>Your choices</h2>
        <p>You may ask us to access, correct or delete the information you have submitted by contacting us.</p>
        <h2>Contact</h2>
        <p>
          Phone: {s.contact.phone}
          {s.contact.altPhone ? ` / ${s.contact.altPhone}` : ""}
          <br />
          Address: {s.contact.address}
        </p>
        <p className="muted-p">
          <Value v="[This policy should be reviewed by the owner before publishing.]" />
        </p>
      </article>
    </div>
  );
}
