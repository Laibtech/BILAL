"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { homeNavLinks, navigation } from "@/data/portfolio";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";

export function SiteNavbar({
  whatsappNumber,
  wordmark,
  logoUrl,
}: {
  whatsappNumber?: string;
  wordmark?: string;
  logoUrl?: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
      return;
    }
    const sectionIds = ["services", "expertise", "portfolio", "about", "contact"];
    const onScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = `/#${id}`;
        }
      }
      setActiveHash(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className={`site-header${scrolled ? " site-header-scrolled" : ""}`}>
      <nav className="nav-inner" aria-label="Main navigation">
        <Link className="nav-brand" href="/" aria-label={`${wordmark || "Abdul Rauf Bilal"}, home`}>
          {logoUrl?.trim() ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={logoUrl.trim()}
              alt={wordmark || "Abdul Rauf Bilal"}
              className="nav-logo-custom"
            />
          ) : (
            <span className="nav-logo-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="38" height="38" fill="none">
                <path
                  d="M7 26L13.2 10H16.2L22.4 26H19.4L18.1 22.4H11.3L10 26H7ZM12.2 19.8H17.2L14.7 13L12.2 19.8Z"
                  fill="#cbb99a"
                />
                <path
                  d="M23.5 10H28.3C30.4 10 31.7 11.1 31.7 12.9C31.7 14.1 31 15 29.8 15.4C31.3 15.8 32.1 16.9 32.1 18.4C32.1 20.4 30.7 21.6 28.4 21.6H23.5V10ZM26.2 14.4H28C28.8 14.4 29.2 14 29.2 13.3C29.2 12.6 28.8 12.2 28 12.2H26.2V14.4ZM26.2 19.4H28.2C29.1 19.4 29.5 18.9 29.5 18.1C29.5 17.3 29.1 16.8 28.2 16.8H26.2V19.4Z"
                  fill="#f4f3f0"
                />
                <rect x="23.5" y="23.8" width="8.5" height="2" rx="1" fill="#cbb99a" />
              </svg>
            </span>
          )}
        </Link>

        <div className="nav-right">
          <div className="nav-links" id="primary-navigation">
            {homeNavLinks.map((item) => {
              const slug = item.href.replace("/#", "/");
              const isActive =
                pathname === "/" ? activeHash === item.href : pathname === slug;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${isActive ? " nav-link-active" : ""}`}
                  onClick={() => {
                    if (pathname === "/") setActiveHash(item.href);
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <a
            className="nav-cta"
            href={getContextualWhatsAppUrl("general", undefined, whatsappNumber)}
            target="_blank"
            rel="noreferrer"
          >
            Let&apos;s Talk <ArrowUpRight size={12} />
          </a>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "mobile-navigation" : undefined}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-menu">
          <nav className="mobile-menu-links" id="mobile-navigation" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
