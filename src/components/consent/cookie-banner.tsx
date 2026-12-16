"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useConsent } from "./consent-provider";
import { buttonStyles } from "@/components/ui/button-styles";

export function CookieBanner({ analyticsAvailable }: { analyticsAvailable: boolean }) {
  const { consent, preferencesOpen, closePreferences, save } = useConsent();
  const showBanner = consent === null;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [analytics, setAnalytics] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (preferencesOpen && !dialog.open) {
      setAnalytics(Boolean(consent?.analytics));
      dialog.showModal();
    } else if (!preferencesOpen && dialog.open) {
      dialog.close();
    }
  }, [preferencesOpen, consent]);

  return (
    <>
      {showBanner ? (
        <section
          aria-label="Informativa sui cookie"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-3xl border border-sand bg-ivory p-5 shadow-[0_20px_60px_-20px_rgba(48,37,31,0.35)] sm:inset-x-6 sm:bottom-6 sm:p-7"
        >
          <p className="font-display text-2xl leading-tight text-espresso">La tua privacy, con discrezione.</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-strong">
            Usiamo solo cookie tecnici necessari al funzionamento del sito.
            {analyticsAvailable
              ? " Con il tuo consenso, attiveremmo anche cookie di statistica (Google Analytics) per capire come migliorare il sito. "
              : " "}
            Puoi cambiare idea in qualsiasi momento da «Preferenze cookie». Leggi la{" "}
            <Link href="/cookies" className="underline underline-offset-2">
              cookie policy
            </Link>
            .
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {analyticsAvailable ? (
              <>
                <button type="button" onClick={() => save(true)} className={buttonStyles("primary", "sm")}>
                  Accetta
                </button>
                <button type="button" onClick={() => save(false)} className={buttonStyles("outline", "sm")}>
                  Rifiuta
                </button>
              </>
            ) : (
              <button type="button" onClick={() => save(false)} className={buttonStyles("primary", "sm")}>
                Ho capito
              </button>
            )}
          </div>
        </section>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={closePreferences}
        className="m-auto w-[min(92vw,34rem)] border border-sand bg-ivory p-0 text-espresso backdrop:bg-espresso/50 backdrop:backdrop-blur-[2px]"
      >
        <form
          method="dialog"
          className="p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            save(analytics);
          }}
        >
          <h2 id={titleId} className="text-3xl">
            Preferenze cookie
          </h2>
          <fieldset className="mt-6 space-y-5">
            <legend className="sr-only">Categorie di cookie</legend>
            <div className="flex items-start justify-between gap-6 border-t border-sand pt-5">
              <div>
                <p className="font-semibold">Necessari</p>
                <p className="mt-1 text-sm text-muted-strong">
                  Indispensabili per il funzionamento del sito e per ricordare questa scelta. Sempre attivi.
                </p>
              </div>
              <span className="eyebrow shrink-0 text-mocha">Sempre attivi</span>
            </div>
            <div className="flex items-start justify-between gap-6 border-t border-sand pt-5">
              <label htmlFor="consent-analytics" className="cursor-pointer">
                <span className="block font-semibold">Statistica</span>
                <span className="mt-1 block text-sm text-muted-strong">
                  {analyticsAvailable
                    ? "Google Analytics 4, per misurare in forma aggregata le visite e migliorare il sito."
                    : "Attualmente non utilizziamo cookie di statistica."}
                </span>
              </label>
              <input
                id="consent-analytics"
                type="checkbox"
                role="switch"
                checked={analytics}
                disabled={!analyticsAvailable}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-espresso"
              />
            </div>
          </fieldset>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={closePreferences} className={buttonStyles("ghost", "sm")}>
              Annulla
            </button>
            <button type="submit" className={buttonStyles("primary", "sm")}>
              Salva preferenze
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function CookiePreferencesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();
  return (
    <button type="button" onClick={openPreferences} className={className}>
      Preferenze cookie
    </button>
  );
}
