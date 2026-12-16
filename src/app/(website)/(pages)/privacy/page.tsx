import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { fullAddress } from "@/lib/format";
import { LegalPage } from "@/components/layout/legal-page";
import { ENQUIRY_RETENTION_LABEL, LEGAL_LAST_UPDATED, LEGAL_TEXTS_APPROVED } from "@/config/legal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Privacy policy", description: "Informativa sul trattamento dei dati personali.", path: "/privacy", noindex: !LEGAL_TEXTS_APPROVED });
}

export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const controller = s.legal_company_name ?? "[Ragione sociale del titolare]";
  const address = s.legal_address ?? fullAddress(s) ?? "[Sede legale]";
  return (
    <LegalPage title="Informativa privacy" path="/privacy" approved={LEGAL_TEXTS_APPROVED} updated={LEGAL_LAST_UPDATED}>
      <p>Informativa ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679 («GDPR») per chi visita il sito e utilizza il modulo di contatto.</p>
      <h2>1. Titolare del trattamento</h2>
      <p>
        {controller}, {address}
        {s.legal_vat_number ? `, P.IVA ${s.legal_vat_number}` : ", P.IVA [da indicare]"}. Contatto privacy: {s.email ?? "[email da indicare]"}.
      </p>
      <h2>2. Dati trattati e finalità</h2>
      <ul>
        <li>
          <strong>Richieste tramite modulo di contatto</strong>: nome, email, telefono (facoltativo), argomento e messaggio, per rispondere alla tua richiesta. Base
          giuridica: esecuzione di misure precontrattuali su tua richiesta (art. 6.1.b GDPR).
        </li>
        <li>
          <strong>Comunicazioni promozionali</strong>: solo se hai espresso il consenso facoltativo e separato (art. 6.1.a GDPR), revocabile in qualsiasi momento.
        </li>
        <li>
          <strong>Statistiche di navigazione</strong>: solo se acconsenti ai cookie di statistica (Google Analytics 4). Vedi la cookie policy.
        </li>
        <li>
          <strong>Sicurezza del sito</strong>: per prevenire abusi del modulo, l&apos;indirizzo IP viene trasformato in un codice non reversibile (hash) usato
          temporaneamente per limitare gli invii ripetuti; l&apos;IP in chiaro non viene conservato. Base giuridica: legittimo interesse (art. 6.1.f GDPR).
        </li>
      </ul>
      <h2>3. Prenotazioni</h2>
      <p>
        Le prenotazioni avvengono sulla piattaforma Fresha, che tratta i dati secondo la propria informativa. Questo sito non raccoglie né conserva dati relativi
        agli appuntamenti. [Verificare con il professionista privacy i rapporti di titolarità con Fresha.]
      </p>
      <h2>4. Conservazione</h2>
      <p>Le richieste di contatto chiuse sono cancellate automaticamente dopo {ENQUIRY_RETENTION_LABEL}. I consensi marketing sono conservati fino a revoca.</p>
      <h2>5. Destinatari e trasferimenti</h2>
      <p>
        I dati sono trattati da personale autorizzato e da fornitori che agiscono come responsabili del trattamento: hosting (Vercel Inc.), database
        (Supabase), invio email (Resend) e, se acconsenti, Google (Analytics). Alcuni fornitori possono trasferire dati fuori dallo SEE sulla base di garanzie
        adeguate (es. Clausole Contrattuali Standard o EU-US Data Privacy Framework). [Verificare regioni di hosting e accordi DPA.]
      </p>
      <h2>6. I tuoi diritti</h2>
      <p>
        Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opporti al trattamento (artt. 15–22 GDPR), oltre a revocare il consenso
        in qualsiasi momento, scrivendo a {s.email ?? "[email da indicare]"}. Hai diritto di proporre reclamo al Garante per la protezione dei dati personali
        (www.garanteprivacy.it).
      </p>
    </LegalPage>
  );
}
