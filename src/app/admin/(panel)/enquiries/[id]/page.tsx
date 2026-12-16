import { notFound } from "next/navigation";
import { Mail, Phone, Trash2 } from "lucide-react";
import { getEnquiry } from "@/lib/admin/data";
import { deleteEnquiry } from "@/app/admin/_actions/enquiries";
import { AdminPage, Card, StatusBadge, adminButton } from "@/components/admin/ui";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { EnquiryForm } from "@/components/admin/enquiry-form";
import { ENQUIRY_CATEGORIES } from "@/lib/validation/schemas";

const fmt = new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Rome" });

export default async function EnquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await getEnquiry(id);
  if (!e) notFound();
  return (
    <AdminPage
      title={e.name}
      back={{ href: "/admin/enquiries", label: "Richieste" }}
      actions={
        <ConfirmAction
          action={deleteEnquiry.bind(null, e.id)}
          label={
            <>
              <Trash2 aria-hidden="true" className="size-4" /> Elimina
            </>
          }
          title="Eliminare la richiesta?"
          message="I dati di questa persona verranno cancellati definitivamente (anche su richiesta dell'interessato, art. 17 GDPR)."
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={e.status} />
            <span className="text-sm text-muted-strong">{fmt.format(new Date(e.created_at))}</span>
            <span className="text-sm text-muted-strong">· {ENQUIRY_CATEGORIES.find((c) => c.value === e.category)?.label}</span>
          </div>
          <p className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-espresso">{e.message}</p>
          <dl className="mt-8 grid gap-4 border-t border-sand pt-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="field-label">Email</dt>
              <dd>
                <a href={`mailto:${e.email}`} className="text-mocha underline">
                  {e.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="field-label">Telefono</dt>
              <dd>{e.phone ? <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="text-mocha underline">{e.phone}</a> : "—"}</dd>
            </div>
            <div>
              <dt className="field-label">Informativa privacy</dt>
              <dd>Presa visione il {fmt.format(new Date(e.privacy_acknowledged_at))}</dd>
            </div>
            <div>
              <dt className="field-label">Consenso marketing</dt>
              <dd>{e.marketing_consent ? "Sì" : "No"}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-2">
            <a href={`mailto:${e.email}?subject=${encodeURIComponent("La Grande Bellezza — risposta alla tua richiesta")}`} className={adminButton.primary}>
              <Mail aria-hidden="true" className="size-4" /> Rispondi via email
            </a>
            {e.phone ? (
              <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={adminButton.secondary}>
                <Phone aria-hidden="true" className="size-4" /> Chiama
              </a>
            ) : null}
          </div>
        </Card>
        <Card title="Gestione">
          <EnquiryForm id={e.id} status={e.status} notes={e.internal_notes} />
        </Card>
      </div>
    </AdminPage>
  );
}
