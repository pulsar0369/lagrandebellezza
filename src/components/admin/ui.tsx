import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function AdminPage({ title, description, actions, back, children }: { title: string; description?: string; actions?: ReactNode; back?: { href: string; label: string }; children: ReactNode }) {
  return (
    <main id="contenuto" className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-8 lg:pt-12">
      {back ? (
        <Link href={back.href} className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-strong hover:text-espresso">
          ← {back.label}
        </Link>
      ) : null}
      <header className={cn("flex flex-col gap-4 border-b border-sand pb-6 sm:flex-row sm:items-end sm:justify-between", back && "mt-4")}>
        <div>
          <h1 className="font-display text-4xl text-espresso">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-strong">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>
      <div className="mt-8">{children}</div>
    </main>
  );
}

const STATUS_STYLES: Record<string, string> = {
  published: "bg-success/10 text-success",
  draft: "bg-sand/60 text-espresso-soft",
  archived: "bg-muted/15 text-muted-strong",
  new: "bg-champagne/25 text-espresso",
  in_progress: "bg-mocha/15 text-mocha",
  contacted: "bg-success/10 text-success",
  closed: "bg-muted/15 text-muted-strong",
};
export const STATUS_LABELS: Record<string, string> = {
  published: "Pubblicato",
  draft: "Bozza",
  archived: "Archiviato",
  new: "Nuova",
  in_progress: "In lavorazione",
  contacted: "Contattata",
  closed: "Chiusa",
};

export function StatusBadge({ status, scheduled }: { status: string; scheduled?: boolean }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold", scheduled ? "bg-champagne/25 text-espresso" : STATUS_STYLES[status])}>
      {scheduled ? "Programmato" : (STATUS_LABELS[status] ?? status)}
    </span>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "warning" | "error"; children: ReactNode }) {
  const tones = {
    info: "border-sand bg-white text-espresso",
    success: "border-success/30 bg-success/5 text-success",
    warning: "border-champagne bg-champagne/10 text-espresso",
    error: "border-danger/30 bg-danger/5 text-danger",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("border-l-2 px-4 py-3 text-sm leading-relaxed", tones[tone])}>
      {children}
    </div>
  );
}

export function Card({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("border border-sand bg-white p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-espresso-soft">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export const adminButton = {
  primary: "inline-flex min-h-10 items-center justify-center gap-2 bg-espresso px-4 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-mocha disabled:opacity-50",
  secondary: "inline-flex min-h-10 items-center justify-center gap-2 border border-espresso/25 bg-white px-4 text-xs font-semibold uppercase tracking-[0.14em] text-espresso transition-colors hover:border-espresso disabled:opacity-50",
  danger: "inline-flex min-h-10 items-center justify-center gap-2 border border-danger/40 bg-white px-4 text-xs font-semibold uppercase tracking-[0.14em] text-danger transition-colors hover:bg-danger hover:text-white disabled:opacity-50",
  ghost: "inline-flex min-h-9 items-center justify-center gap-1.5 px-2 text-xs font-semibold text-espresso-soft hover:text-espresso disabled:opacity-40",
};
