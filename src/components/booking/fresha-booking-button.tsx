"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import { countBookingClick, trackEvent } from "@/lib/analytics/track";
import { cn } from "@/lib/cn";

type Props = {
  /** Resolved official Fresha URL (see resolveFreshaUrl). null = not configured. */
  href: string | null;
  label?: string;
  /** Where on the site the button lives, e.g. "hero", "service:balayage". */
  source: string;
  /** Which booking target, e.g. "global" or a service slug. */
  target?: string;
  serviceName?: string;
  variant?: "primary" | "outline" | "light" | "outline-light";
  size?: "sm" | "md" | "lg";
  className?: string;
  showIcon?: boolean;
};

/**
 * The ONE booking entry point of the site. Always leads to the salon's
 * official Fresha booking page (new tab). If no Fresha URL is configured yet,
 * it falls back to the contact page so visitors are never left at a dead end.
 */
export function FreshaBookingButton({
  href,
  label = "Prenota su Fresha",
  source,
  target = "global",
  serviceName,
  variant = "primary",
  size = "md",
  className,
  showIcon = true,
}: Props) {
  const styles = buttonStyles(variant, size, className);

  if (!href) {
    return (
      <Link
        href="/contact?motivo=prenotazione"
        className={styles}
        data-booking-configured="false"
        data-testid="booking-cta"
      >
        Richiedi un appuntamento
      </Link>
    );
  }

  const accessibleLabel = serviceName
    ? `${label}: ${serviceName} (si apre Fresha in una nuova scheda)`
    : `${label} (si apre Fresha in una nuova scheda)`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={styles}
      aria-label={accessibleLabel}
      data-booking-configured="true"
      data-testid="booking-cta"
      onClick={() => {
        countBookingClick(source, target);
        trackEvent("booking_click", { source, target, destination: "fresha" });
      }}
    >
      <span>{label}</span>
      {showIcon ? (
        <ArrowUpRight
          aria-hidden="true"
          className={cn("size-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5")}
          strokeWidth={1.5}
        />
      ) : null}
    </a>
  );
}
