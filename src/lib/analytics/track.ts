"use client";

type GtagFn = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

/** Sends a GA4 event only if GA was loaded (i.e. analytics consent granted). */
export function trackEvent(name: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

/**
 * Anonymous, cookie-less first-party counter of booking CTA clicks
 * (aggregated per day/source; no identifiers). These are CLICKS, not bookings.
 */
export function countBookingClick(source: string, target: string) {
  try {
    const body = JSON.stringify({ source, target });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
    }
  } catch {
    // Never block navigation to Fresha because of tracking.
  }
}
