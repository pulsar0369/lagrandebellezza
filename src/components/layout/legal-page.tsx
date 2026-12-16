import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/**
 * Wrapper for DRAFT legal pages. The draft notice stays until the texts are
 * reviewed by the business and a privacy professional, then LEGAL_TEXTS_APPROVED
 * is set to true in src/config/legal.ts.
 */
export function LegalPage({ title, path, approved, updated, children }: { title: string; path: string; approved: boolean; updated: string; children: ReactNode }) {
  return (
    <div className="container-editorial pb-24 pt-32 sm:pt-40">
      <Breadcrumbs items={[{ name: title, path }]} />
      <div className="mx-auto mt-12 max-w-3xl">
        {!approved ? (
          <p role="note" className="mb-10 border border-champagne bg-white/50 px-5 py-4 text-sm leading-relaxed text-espresso">
            <strong className="font-semibold">Bozza in revisione.</strong> Questo testo è una bozza tecnica predisposta per la revisione da parte del titolare e di un
            professionista privacy. Le parti tra parentesi quadre vanno completate.
          </p>
        ) : null}
        <h1 className="text-display-md text-espresso">{title}</h1>
        <p className="mt-4 text-sm text-muted-strong">Ultimo aggiornamento: {updated}</p>
        <div className="prose-editorial mt-12 [&_h2]:mt-12">{children}</div>
      </div>
    </div>
  );
}
