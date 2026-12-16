import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { getAdminSettings, getDashboardData } from "@/lib/admin/data";
import { requireStaff } from "@/lib/auth/session";
import { readiness } from "@/lib/admin/readiness";
import { publicImageUrl } from "@/lib/storage";
import { publicEnv } from "@/lib/env";
import { AdminPage, Card, Notice, StatusBadge } from "@/components/admin/ui";
import { ENQUIRY_CATEGORIES } from "@/lib/validation/schemas";

const fmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });
const ENTITY_LABEL: Record<string, string> = {
  services: "Servizio",
  service_categories: "Categoria",
  gallery_items: "Galleria",
  team_members: "Team",
  testimonials: "Recensione",
  enquiries: "Richiesta",
  blog_posts: "Articolo",
  blog_categories: "Categoria journal",
  instagram_posts: "Instagram",
  promotions: "Annuncio",
  site_settings: "Impostazioni",
  profiles: "Utente",
};
const ACTION_LABEL: Record<string, string> = { insert: "creato", update: "modificato", delete: "eliminato" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ error?: string; password?: string }> }) {
  const [user, data, settings, sp] = await Promise.all([requireStaff(), getDashboardData(), getAdminSettings(), searchParams]);
  const checks = readiness(settings);
  const pending = checks.filter((c) => !c.ok);
  const draftsTotal = Object.values(data.drafts).reduce((a, b) => a + b, 0);

  return (
    <AdminPage title={`Buongiorno${user.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}.`} description="Una panoramica del sito e delle richieste.">
      {sp.error === "forbidden" ? (
        <div className="mb-6">
          <Notice tone="error">Questa sezione è riservata al titolare.</Notice>
        </div>
      ) : null}
      {sp.password === "updated" ? (
        <div className="mb-6">
          <Notice tone="success">Password aggiornata.</Notice>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Nuove richieste">
          <p className="font-display text-5xl text-espresso">{data.newEnquiries}</p>
          <p className="mt-1 text-xs text-muted-strong">{data.openEnquiries} aperte in totale</p>
          <Link href="/admin/enquiries?status=new" className="mt-3 inline-block text-xs font-semibold uppercase tracking-[0.12em] text-mocha hover:underline">
            Apri →
          </Link>
        </Card>
        <Card title="Click su «Prenota» · 30 gg">
          {data.clicksTracked ? (
            <>
              <p className="font-display text-5xl text-espresso">{data.clicksTotal}</p>
              <p className="mt-1 text-xs text-muted-strong">Click verso Fresha, non prenotazioni effettive.</p>
            </>
          ) : (
            <p className="text-sm text-muted-strong">Nessun click registrato finora. I click vengono contati in forma anonima quando i visitatori aprono Fresha.</p>
          )}
        </Card>
        <Card title="Traffico del sito">
          {publicEnv.gaMeasurementId ? (
            <p className="text-sm text-muted-strong">
              Google Analytics è attivo (solo visitatori che acconsentono).{" "}
              <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="text-mocha underline">
                Apri Analytics
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted-strong">Collegamento richiesto: imposta NEXT_PUBLIC_GA_MEASUREMENT_ID per misurare le visite.</p>
          )}
        </Card>
        <Card title="Bozze da pubblicare">
          <p className="font-display text-5xl text-espresso">{draftsTotal}</p>
          <p className="mt-1 text-xs text-muted-strong">
            {Object.entries(data.drafts)
              .filter(([, n]) => n > 0)
              .map(([k, n]) => `${n} ${k === "gallery" ? "galleria" : k === "journal" ? "journal" : k === "services" ? "servizi" : k === "team" ? "team" : "recensioni"}`)
              .join(" · ") || "Nessuna"}
          </p>
        </Card>
      </div>

      {pending.length ? (
        <Card title={`Prima del lancio · ${pending.length} da completare`} className="mt-6">
          <ul className="divide-y divide-sand">
            {checks.map((c) => (
              <li key={c.key} className="flex items-start gap-3 py-3">
                {c.ok ? (
                  <CheckCircle2 aria-label="Completato" className="mt-0.5 size-4 shrink-0 text-success" />
                ) : (
                  <CircleAlert aria-label="Da completare" className="mt-0.5 size-4 shrink-0 text-mocha" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-espresso">
                    {c.href && !c.ok ? (
                      <Link href={c.href} className="hover:underline">
                        {c.label}
                      </Link>
                    ) : (
                      c.label
                    )}
                  </p>
                  {!c.ok ? <p className="text-xs text-muted-strong">{c.detail}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Ultime richieste" action={<Link href="/admin/enquiries" className="text-xs text-mocha hover:underline">Tutte</Link>}>
          {data.recentEnquiries.length ? (
            <ul className="divide-y divide-sand">
              {data.recentEnquiries.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/admin/enquiries/${e.id}`} className="min-w-0 flex-1 hover:underline">
                    <span className="block truncate text-sm text-espresso">{e.name}</span>
                    <span className="text-xs text-muted-strong">
                      {ENQUIRY_CATEGORIES.find((c) => c.value === e.category)?.label} · {fmt.format(new Date(e.created_at))}
                    </span>
                  </Link>
                  <StatusBadge status={e.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-strong">Nessuna richiesta ricevuta.</p>
          )}
        </Card>

        <Card title="Click su «Prenota» per posizione · 30 gg">
          {data.clicksBySource.length ? (
            <ul className="space-y-2">
              {data.clicksBySource.map(([source, n]) => (
                <li key={source} className="flex items-center gap-3 text-sm">
                  <span className="w-40 truncate text-espresso-soft">{source}</span>
                  <span className="h-2 flex-1 bg-ivory">
                    <span className="block h-2 bg-champagne" style={{ width: `${Math.max(4, (n / data.clicksBySource[0][1]) * 100)}%` }} />
                  </span>
                  <span className="w-10 text-right tabular-nums text-espresso">{n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-strong">Ancora nessun dato.</p>
          )}
        </Card>

        <Card title="Ultime foto caricate" action={<Link href="/admin/gallery" className="text-xs text-mocha hover:underline">Galleria</Link>}>
          {data.recentGallery.length ? (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
              {data.recentGallery.map((g) => {
                const url = publicImageUrl(g.image_path);
                return (
                  <li key={g.id}>
                    <Link href={`/admin/gallery/${g.id}`} className="relative block aspect-square overflow-hidden bg-ivory" aria-label={g.title ?? "Foto"}>
                      {url ? <Image src={url} alt="" fill sizes="120px" className="object-cover" /> : null}
                      {g.status !== "published" ? <span className="absolute bottom-1 left-1 bg-white/90 px-1.5 text-[0.6rem] font-semibold">Bozza</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-strong">Nessuna foto caricata.</p>
          )}
        </Card>

        <Card title="Pubblicati di recente">
          {data.recentPublished.length ? (
            <ul className="divide-y divide-sand">
              {data.recentPublished.map((p) => (
                <li key={p.id} className="py-2.5 text-sm">
                  <Link href={p.href} className="text-espresso hover:underline">
                    {p.label}
                  </Link>
                  <span className="text-xs text-muted-strong"> · {p.kind}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-strong">Ancora nessun contenuto pubblicato.</p>
          )}
          {data.activity.length ? (
            <>
              <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-espresso-soft">Attività recente</h3>
              <ul className="mt-2 space-y-1 text-xs text-muted-strong">
                {data.activity.map((a) => (
                  <li key={a.id}>
                    {fmt.format(new Date(a.created_at))} — {ENTITY_LABEL[a.entity_type] ?? a.entity_type} {ACTION_LABEL[a.action]}
                    {(a.summary as { label?: string })?.label ? `: ${(a.summary as { label?: string }).label}` : ""}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>
      </div>
    </AdminPage>
  );
}
