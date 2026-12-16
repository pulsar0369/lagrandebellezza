import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center bg-ivory">
      <div className="container-editorial py-24 text-center">
        <p className="eyebrow text-mocha">Errore 404</p>
        <h1 className="mt-6 text-display-lg text-espresso">Pagina non trovata.</h1>
        <p className="mx-auto mt-6 max-w-md text-muted-strong">La pagina che cerchi non esiste o è stata spostata.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonStyles("primary")}>
            Torna alla home
          </Link>
          <Link href="/services" className={buttonStyles("outline")}>
            Scopri i servizi
          </Link>
        </div>
      </div>
    </main>
  );
}
