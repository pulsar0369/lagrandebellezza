import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo/metadata";
import { fullAddress } from "@/lib/format";
import { LegalPage } from "@/components/layout/legal-page";
import { LEGAL_LAST_UPDATED, LEGAL_TEXTS_APPROVED } from "@/config/legal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildMetadata({ settings, title: "Note legali", description: "Dati societari e note legali.", path: "/legal", noindex: !LEGAL_TEXTS_APPROVED });
}

export default async function LegalNotesPage() {
  const s = await getSiteSettings();
  return (
    <LegalPage title="Note legali" path="/legal" approved={LEGAL_TEXTS_APPROVED} updated={LEGAL_LAST_UPDATED}>
      <h2>Dati dell&apos;attività</h2>
      <ul>
        <li>Ragione sociale: {s.legal_company_name ?? "[da indicare]"}</li>
        <li>Sede legale: {s.legal_address ?? fullAddress(s) ?? "[da indicare]"}</li>
        <li>Partita IVA: {s.legal_vat_number ?? "[da indicare]"}</li>
        <li>REA: {s.legal_rea ?? "[da indicare, se applicabile]"}</li>
        <li>Contatti: {s.email ?? "[email]"}{s.phone ? ` · ${s.phone}` : ""}</li>
      </ul>
      <h2>Contenuti e immagini</h2>
      <p>
        Testi e fotografie presenti sul sito appartengono al titolare o sono utilizzati con autorizzazione. Le immagini delle clienti sono pubblicate solo con il
        loro consenso. Prezzi e durate dei servizi, ove indicati, sono orientativi: fa fede quanto confermato in salone o su Fresha.
      </p>
    </LegalPage>
  );
}
