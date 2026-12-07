"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let lastTrackedPath = "";
let lastTrackedAt = 0;

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const now = Date.now();
    // Guard against React Strict Mode double-invocation in dev
    if (lastTrackedPath === pathname && now - lastTrackedAt < 3000) {
      return;
    }
    lastTrackedPath = pathname;
    lastTrackedAt = now;

    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventType: "pageview",
        path: pathname,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      }),
    }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    function handleLinkClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (href.startsWith("https://wa.me/")) {
        void fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: JSON.stringify({
            eventType: "whatsapp_click",
            path: window.location.pathname || "/",
          }),
        }).catch(() => {});
      }
    }

    document.addEventListener("click", handleLinkClick, { passive: true });
    return () => document.removeEventListener("click", handleLinkClick);
  }, []);

  return null;
}
