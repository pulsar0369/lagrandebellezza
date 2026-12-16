"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { mainNavigation } from "@/config/site";
import { Wordmark } from "./wordmark";
import { FreshaBookingButton } from "@/components/booking/fresha-booking-button";
import { cn } from "@/lib/cn";

type Props = {
  bookingUrl: string | null;
  logoPath: string | null;
  logoAlt: string | null;
  instagramUrl: string | null;
  phone: string | null;
  /** Header starts transparent over a dark hero on the homepage. */
  overlay?: boolean;
};

function NavLinks({ tone, onNavigate }: { tone: "dark" | "light"; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavList tone={tone} pathname={pathname} onNavigate={onNavigate} />;
}

function NavList({ tone, pathname, onNavigate }: { tone: "dark" | "light"; pathname: string | null; onNavigate?: () => void }) {
  return (
    <ul className="flex items-center gap-7 xl:gap-9">
      {mainNavigation.map((item) => {
        const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "link-draw py-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] transition-colors",
                tone === "light" ? "text-ivory/85 hover:text-ivory" : "text-espresso/80 hover:text-espresso",
                active && (tone === "light" ? "text-ivory [background-size:100%_1px]" : "text-espresso [background-size:100%_1px]"),
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SiteHeader({ bookingUrl, logoPath, logoAlt, instagramUrl, phone, overlay = false }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const reduce = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = !overlay || scrolled;
  const tone: "dark" | "light" = solid || open ? "dark" : "light";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
        solid && !open ? "bg-ivory/92 shadow-[0_1px_0_0_rgba(48,37,31,0.08)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <a
        href="#contenuto"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-espresso focus:px-4 focus:py-2 focus:text-ivory"
      >
        Vai al contenuto
      </a>
      <div className={cn("container-editorial flex items-center justify-between transition-[height] duration-500", solid ? "h-[4.5rem]" : "h-20 sm:h-24")}>
        <Link href="/" aria-label="La Grande Bellezza Hair & Beauty — Home" className="relative z-[60]" onClick={() => setOpen(false)}>
          <Wordmark logoPath={logoPath} logoAlt={logoAlt} tone={tone} />
        </Link>

        <nav aria-label="Principale" className="hidden lg:block">
          <Suspense fallback={<NavList tone={tone} pathname={null} />}>
            <NavLinks tone={tone} />
          </Suspense>
        </nav>

        <div className="relative z-[60] flex items-center gap-3">
          {/* Mobile has the sticky booking bar instead; wrapper hides it reliably. */}
          <span className="hidden sm:block">
            <FreshaBookingButton
              href={bookingUrl}
              label="Prenota"
              source="header"
              size="sm"
              variant={tone === "light" ? "outline-light" : "primary"}
              showIcon={false}
            />
          </span>
          <button
            ref={toggleRef}
            type="button"
            className={cn("flex h-11 w-11 items-center justify-center lg:hidden", tone === "light" ? "text-ivory" : "text-espresso")}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Chiudi il menu" : "Apri il menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-3 w-7">
              <span className={cn("absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500", open && "translate-y-1.5 rotate-45")} />
              <span className={cn("absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500", open && "-translate-y-1.5 -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ivory pt-28 lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Menu mobile" className="container-editorial flex-1">
              <ul className="space-y-1">
                {[{ href: "/", label: "Home" }, ...mainNavigation].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline gap-4 py-2 font-display text-[2.6rem] leading-tight text-espresso"
                    >
                      <span className="w-7 font-sans text-[0.65rem] tracking-[0.2em] text-muted-strong">{String(i + 1).padStart(2, "0")}</span>
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="container-editorial space-y-5 border-t border-sand py-8">
              <FreshaBookingButton href={bookingUrl} label="Prenota la tua esperienza" source="mobile-menu" size="lg" className="w-full" />
              <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-strong">
                {phone ? <a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a> : null}
                {instagramUrl ? (
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
