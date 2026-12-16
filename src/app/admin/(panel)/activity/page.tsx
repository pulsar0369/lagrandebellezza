import { requireOwnerPage } from "@/lib/auth/session";
import { listActivity } from "@/lib/admin/data";
import { AdminPage } from "@/components/admin/ui";

const fmt = new Intl.DateTimeFormat("it-IT", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Rome" });
const ACTION: Record<string, string> = { insert: "Creazione", update: "Modifica", delete: "Eliminazione" };

export default async function ActivityPage() {
  await requireOwnerPage();
  const rows = await listActivity();
  return (
    <AdminPage title="Registro attività" description="Le ultime 200 modifiche effettuate dall'area riservata. Non contiene dati dei clienti.">
      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-sand bg-ivory/60 text-xs uppercase tracking-[0.12em] text-espresso-soft">
            <tr>
              <th scope="col" className="px-4 py-3">Quando</th>
              <th scope="col" className="px-4 py-3">Chi</th>
              <th scope="col" className="px-4 py-3">Azione</th>
              <th scope="col" className="px-4 py-3">Elemento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {rows.map((r) => {
              const actor = r.actor as { email: string; full_name: string | null } | null;
              return (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-4 py-2.5 text-muted-strong">{fmt.format(new Date(r.created_at))}</td>
                  <td className="px-4 py-2.5">{actor?.full_name ?? actor?.email ?? "—"}</td>
                  <td className="px-4 py-2.5">{ACTION[r.action] ?? r.action}</td>
                  <td className="px-4 py-2.5">
                    {r.entity_type}
                    {(r.summary as { label?: string; status?: string })?.label ? ` · ${(r.summary as { label?: string }).label}` : ""}
                    {(r.summary as { status?: string })?.status ? ` → ${(r.summary as { status?: string }).status}` : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="p-6 text-sm text-muted-strong">Nessuna attività registrata.</p> : null}
      </div>
    </AdminPage>
  );
}
