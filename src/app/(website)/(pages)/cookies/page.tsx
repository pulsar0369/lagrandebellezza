import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { LegalPage } from "@/components/layout/legal-page";
import { CookiePreferencesButton } from "@/components/consent/cookie-banner";
import { LEGAL_LAST_UPDATED, LEGAL_TEXTS_APPROVED } from "@/config/legal";
import { publicEnv } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Cookie policy", description: "Informazioni sui cookie utilizzati dal sito e gestione delle preferenze.", path: "/cookies", noindex: !LEGAL_TEXTS_APPROVED });
}

export default function CookiesPage() {
  const ga = Boolean(publicEnv.gaMeasurementId);
  return (
    <LegalPage title="Cookie policy" path="/cookies" approved={LEGAL_TEXTS_APPROVED} updated={LEGAL_LAST_UPDATED}>
      <p>
        Questo sito utilizza cookie tecnici necessari e, solo previo consenso, cookie di statistica. Nessun cookie di profilazione o marketing è utilizzato. I
        cookie non necessari non vengono installati prima della tua scelta; rifiutare è semplice quanto accettare.
      </p>
      <h2>Cookie tecnici (sempre attivi)</h2>
      <ul>
        <li>
          <strong>lgb_consent</strong> — memorizza le tue preferenze sui cookie. Durata: 6 mesi.
        </li>
        <li>
          <strong>sb-*</strong> — solo per il personale autorizzato che accede all&apos;area di amministrazione: mantengono la sessione di accesso.
        </li>
      </ul>
      <h2>Cookie di statistica (solo con consenso)</h2>
      {ga ? (
        <ul>
          <li>
            <strong>_ga, _ga_*</strong> — Google Analytics 4 (Google Ireland Ltd.), per statistiche aggregate sulle visite. Durata: fino a 2 anni. Segnali
            pubblicitari disattivati.
          </li>
        </ul>
      ) : (
        <p>Al momento non sono attivi cookie di statistica.</p>
      )}
      <h2>Contenuti di terze parti</h2>
      <p>
        I pulsanti di prenotazione aprono il sito di Fresha in una nuova scheda: da quel momento si applica l&apos;informativa di Fresha. I link a Instagram e Google
        Maps aprono i rispettivi siti.
      </p>
      <h2>Gestisci le preferenze</h2>
      <p>
        Puoi modificare o revocare il consenso in qualsiasi momento: <CookiePreferencesButton className="underline underline-offset-4" />.
      </p>
    </LegalPage>
  );
}
