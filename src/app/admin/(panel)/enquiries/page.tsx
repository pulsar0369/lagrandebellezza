import Link from "next/link";
import { listEnquiries } from "@/lib/admin/data";
import { AdminPage, Notice, StatusBadge, adminButton } from "@/components/admin/ui";
import { ENQUIRY_CATEGORIES } from "@/lib/validation/schemas";

const fmt = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });
type SP = { status?: string; q?: string; category?: string; deleted?: string };

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const rows = await listEnquiries(sp);
  return (
    <AdminPage title="Richieste" description="Messaggi inviati dal modulo di contatto. Dati personali: non condividerli fuori dal salone.">
      {sp.deleted ? (
        <div className="mb-6">
          <Notice tone="success">Richiesta eliminata.</Notice>
        </div>
      ) : null}
      <form className="mb-6 flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="q" className="field-label">
            Cerca
          </label>
          <input id="q" name="q" defaultValue={sp.q ?? ""} placeholder="Nome, email, telefono, testo" className="field-input w-72" />
        </div>
        <div>
          <label htmlFor="status" className="field-label">
            Stato
          </label>
          <select id="status" name="status" defaultValue={sp.status ?? ""} className="field-input w-44">
            <option value="">Tutti</option>
            <option value="new">Nuove</option>
            <option value="in_progress">In lavorazione</option>
            <option value="contacted">Contattate</option>
            <option value="closed">Chiuse</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="field-label">
            Argomento
          </label>
          <select id="category" name="category" defaultValue={sp.category ?? ""} className="field-input w-52">
            <option value="">Tutti</option>
            {ENQUIRY_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <button className={adminButton.secondary}>Filtra</button>
        {sp.q || sp.status || sp.category ? (
          <Link href="/admin/enquiries" className={adminButton.ghost}>
            Azzera
          </Link>
        ) : null}
      </form>

      {rows.length === 0 ? (
        <div className="border border-dashed border-sand bg-white p-10 text-center text-sm text-muted-strong">Nessuna richiesta.</div>
      ) : (
        <div className="overflow-x-auto border border-sand bg-white">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <caption className="sr-only">Elenco richieste</caption>
            <thead className="border-b border-sand bg-ivory/60 text-xs uppercase tracking-[0.12em] text-espresso-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Data</th>
                <th scope="col" className="px-4 py-3 font-semibold">Nome</th>
                <th scope="col" className="px-4 py-3 font-semibold">Argomento</th>
                <th scope="col" className="px-4 py-3 font-semibold">Messaggio</th>
                <th scope="col" className="px-4 py-3 font-semibold">Stato</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {rows.map((e) => (
                <tr key={e.id} className={e.status === "new" ? "bg-champagne/5" : undefined}>
                  <td className="whitespace-nowrap px-4 py-3 text-muted-strong">{fmt.format(new Date(e.created_at))}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-medium text-espresso hover:underline">
                      {e.name}
                    </Link>
                    <span className="block text-xs text-muted-strong">{e.email}</span>
                  </td>
                  <td className="px-4 py-3 text-espresso-soft">{ENQUIRY_CATEGORIES.find((c) => c.value === e.category)?.label}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-muted-strong">{e.message}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={e.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminPage>
  );
}
