import type { ReactNode } from "react";

export function AuthCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main id="contenuto" className="flex min-h-dvh items-center justify-center bg-espresso px-4 py-16">
      <div className="w-full max-w-md">
        <p className="text-center font-display text-3xl text-ivory">
          La Grande <em>Bellezza</em>
        </p>
        <p className="mt-1 text-center text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-champagne-light">Area riservata</p>
        <div className="mt-10 bg-ivory p-7 sm:p-9">
          <h1 className="font-display text-3xl text-espresso">{title}</h1>
          {description ? <p className="mt-2 text-sm leading-relaxed text-muted-strong">{description}</p> : null}
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </main>
  );
}
