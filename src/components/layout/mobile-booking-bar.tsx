"use client";

import { useEffect, useState } from "react";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { useConsent } from "@/components/consent/consent-provider";
import { cn } from "@/lib/cn";

/** Persistent booking CTA on small screens (appears after the hero). */
export function MobileBookingBar({ bookingUrl }: { bookingUrl: string | null }) {
  const [visible, setVisible] = useState(false);
  const { consent } = useConsent();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Stay out of the way while the cookie banner asks for a choice.
  const hidden = !visible || consent === null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-ivory/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-editorial)] sm:hidden",
        hidden ? "translate-y-full" : "translate-y-0",
      )}
      aria-hidden={hidden}
      inert={hidden}
    >
      <FreshaBookingButton href={bookingUrl} label="Prenota ora" source="mobile-sticky" className="w-full" />
    </div>
  );
}
