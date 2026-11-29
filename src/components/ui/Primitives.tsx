import Link from "next/link";
import Image from "next/image";
import type { FaqItem, SiteImage } from "@/types";
import { isPlaceholder } from "@/lib/placeholders";
import { breadcrumbJsonLd } from "@/lib/seo";
import { OrnamentDivider } from "./Motifs";

/**
 * Renders a value; if it is still a "[placeholder]" it is shown in a distinct,
 * clearly-editable style (and announced as "to be updated" to screen readers).
 */
export function Value({ v, fallback }: { v: string | null | undefined; fallback?: string }) {
  const text = v || fallback || "[To be updated]";
  if (!isPlaceholder(text)) return <>{text}</>;
  // Only the [bracketed] parts are styled as placeholders; surrounding real text stays normal.
  return (
    <>
      {text.split(/(\[[^\]]*\])/g).map((part, i) =>
        /^\[[^\]]*\]$/.test(part) ? (
          <span key={i} className="placeholder" title="Official information to be added">
            {part.slice(1, -1)}
            <span className="sr-only"> (to be updated)</span>
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify drops undefined values, so placeholders never reach structured data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Small caps English label + Hindi label, e.g. "OUR ROOMS ✦ हमारे कमरे". */
export function Eyebrow({ en, hi, className }: { en: string; hi?: string; className?: string }) {
  return (
    <p className={`eyebrow ${className ?? ""}`}>
      <span>{en}</span>
      {hi ? (
        <>
          <span className="eyebrow-sep" aria-hidden="true">✦</span>
          <span lang="hi" className="hi">{hi}</span>
        </>
      ) : null}
    </p>
  );
}

export function SectionHeading({
  en,
  hi,
  title,
  titleLang,
  lead,
  align = "center",
  as: H = "h2",
  ornament = true,
  id,
}: {
  en: string;
  hi?: string;
  title: React.ReactNode;
  titleLang?: "hi" | "en";
  lead?: React.ReactNode;
  align?: "center" | "left";
  as?: "h1" | "h2" | "h3";
  ornament?: boolean;
  id?: string;
}) {
  return (
    <header className={`section-heading align-${align}`} data-reveal>
      <Eyebrow en={en} hi={hi} />
      <H id={id} className={`section-title ${titleLang === "hi" ? "hi-display" : ""}`} lang={titleLang === "hi" ? "hi" : undefined}>
        {title}
      </H>
      {ornament ? <OrnamentDivider className={align === "left" ? "is-left" : ""} /> : null}
      {lead ? <div className="section-lead">{lead}</div> : null}
    </header>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          <li>
            <Link href="/home">Home</Link>
          </li>
          {items.map((it, i) => (
            <li key={it.path}>
              {i === items.length - 1 ? (
                <span aria-current="page">{it.name}</span>
              ) : (
                <Link href={it.path}>{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  );
}

/** Image-led hero for inner pages. */
export function PageHero({
  image,
  eyebrow,
  eyebrowHi,
  title,
  titleHi,
  subtitle,
  crumbs,
  position = "center",
  children,
  tall = false,
  shade,
}: {
  image: SiteImage;
  eyebrow: string;
  eyebrowHi?: string;
  title: string;
  titleHi?: string;
  subtitle?: React.ReactNode;
  crumbs: { name: string; path: string }[];
  position?: string;
  children?: React.ReactNode;
  tall?: boolean;
  /** Extra darkening on one side when the photo itself has busy signage behind the title. */
  shade?: "left";
}) {
  return (
    <section className={`page-hero ${tall ? "is-tall" : ""} ${shade ? `shade-${shade}` : ""}`} data-hero>
      <div className="page-hero-media">
        <Image
          src={image.src}
          alt=""
          fill
          priority
          sizes="100vw"
          quality={75}
          placeholder={typeof image.src === "string" ? "empty" : "blur"}
          style={{ objectFit: "cover", objectPosition: position }}
        />
      </div>
      <div className="page-hero-overlay" aria-hidden="true" />
      <div className="container page-hero-content">
        <Breadcrumbs items={crumbs} />
        <Eyebrow en={eyebrow} hi={eyebrowHi} className="on-dark" />
        {titleHi ? (
          <h1 className="page-hero-title">
            <span className="hi-display" lang="hi">{titleHi}</span>
            <span className="page-hero-title-en">{title}</span>
          </h1>
        ) : (
          <h1 className="page-hero-title">{title}</h1>
        )}
        {subtitle ? <div className="page-hero-sub">{subtitle}</div> : null}
        {children}
      </div>
    </section>
  );
}

/** Very slow rising points of warm light — used only in mandir sections. Pure CSS. */
export function Particles({ count = 16 }: { count?: number }) {
  // Deterministic pseudo-random layout (stable between server & client).
  const items = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((Math.sin((i + 1) * n) + 1) / 2);
    return {
      left: `${(r(12.9898) * 100).toFixed(2)}%`,
      size: `${(2 + r(78.233) * 4).toFixed(1)}px`,
      delay: `${(-r(37.719) * 22).toFixed(1)}s`,
      duration: `${(16 + r(4.581) * 14).toFixed(1)}s`,
      drift: `${((r(9.17) - 0.5) * 60).toFixed(0)}px`,
    };
  });
  return (
    <div className="particles" aria-hidden="true">
      {items.map((p, i) => (
        <span
          key={i}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
              "--drift": p.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} className="faq-item">
          <summary>
            <span>{f.q}</span>
            <span className="faq-toggle" aria-hidden="true" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
