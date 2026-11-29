"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Announcement } from "@/types";
import { extraNav, mainNav } from "@/lib/navigation";
import { Emblem } from "@/components/ui/Motifs";
import { Icon } from "@/components/ui/Icon";

interface HeaderProps {
  nameEn: string;
  nameHi: string;
  phoneHref: string;
  announcement: Announcement | null;
  checkOut: string;
  gateClosing: string;
}

export function Header({ nameEn, nameHi, phoneHref, announcement, checkOut, gateClosing }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [open, setOpen] = useState(false);
  const [annDismissed, setAnnDismissed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Compact header after a little scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent header only on pages that start with an image hero.
  useEffect(() => {
    setOverHero(!!document.querySelector("[data-hero]"));
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!announcement) return;
    try {
      setAnnDismissed(sessionStorage.getItem(`ann:${announcement.id}`) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [announcement]);

  const dismiss = () => {
    setAnnDismissed(true);
    try {
      if (announcement) sessionStorage.setItem(`ann:${announcement.id}`, "1");
    } catch {
      /* ignore */
    }
  };

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Menu: lock scroll, Escape to close, keep focus inside.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = menuRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && menuRef.current) {
        const els = Array.from(menuRef.current.querySelectorAll<HTMLElement>("a, button"));
        const firstEl = els[0];
        const lastEl = els[els.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const isActive = (href: string) => (href === "/home" ? pathname === "/home" : pathname.startsWith(href));
  const showAnn = !!announcement && !annDismissed;
  const transparent = overHero && !scrolled && !open;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <div
        className={`site-header-wrap ${scrolled ? "is-compact" : ""} ${transparent ? "is-transparent" : "is-solid"} ${showAnn ? "has-ann" : ""}`}
      >
        {showAnn && announcement ? (
          <div className="announcement" role="region" aria-label="Announcement">
            <div className="container announcement-inner">
              <p>
                <Icon name="lamp" size={16} />
                <span>{announcement.message}</span>
                {announcement.hi ? (
                  <span lang="hi" className="hi announcement-hi">
                    {announcement.hi}
                  </span>
                ) : null}
                {announcement.link ? (
                  <Link href={announcement.link.href} className="announcement-link">
                    {announcement.link.label}
                  </Link>
                ) : null}
              </p>
              <button type="button" className="announcement-close" onClick={dismiss} aria-label="Dismiss announcement">
                <span aria-hidden="true">×</span>
              </button>
            </div>
          </div>
        ) : null}

        <header className="site-header">
          <div className="container header-inner">
            <Link href="/home" className="brand" aria-label={`${nameEn} — Home`}>
              <span className="brand-mark">
                <Emblem size={34} />
              </span>
              <span className="brand-text">
                <span className="brand-name">Shree Ganeshdas Gopaldas Chadha</span>
                <span className="brand-sub">
                  Dharamshala <span className="brand-sep" aria-hidden="true">·</span>{" "}
                  <span lang="hi" className="hi">धर्मशाला</span>
                </span>
              </span>
            </Link>

            <nav className="main-nav" aria-label="Main">
              <ul>
                {mainNav.slice(1).map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="header-actions">
              <a href={phoneHref} className="icon-btn header-call" aria-label="Call the Dharamshala">
                <Icon name="phone" size={20} />
              </a>
              <Link href="/book" className="btn btn-accent header-book">
                <span className="hide-sm">Book a Room</span>
                <span className="show-sm">Book</span>
              </Link>
              <button
                ref={toggleRef}
                type="button"
                className={`menu-toggle ${open ? "is-open" : ""}`}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((o) => !o)}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
        </header>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        className={`mobile-menu ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
      >
        <div className="mobile-menu-inner">
          <p className="mobile-menu-title hi-display" lang="hi">
            {nameHi}
          </p>
          <nav aria-label="Mobile">
            <ul>
              {[...mainNav, ...extraNav].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                    <span>{item.label}</span>
                    <span lang="hi" className="hi">{item.hi}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mobile-menu-ctas">
            <Link href="/book" className="btn btn-accent btn-block" onClick={() => setOpen(false)}>
              Book a Room
            </Link>
            <a href={phoneHref} className="btn btn-outline btn-block">
              <Icon name="phone" size={18} /> Call Us
            </a>
          </div>
          <p className="mobile-menu-notice">
            Check-out {checkOut} <span aria-hidden="true">•</span> Gate closes {gateClosing}
          </p>
          <button type="button" className="mobile-menu-close" onClick={close}>
            Close menu
          </button>
        </div>
      </div>
    </>
  );
}
