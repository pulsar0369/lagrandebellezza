import { requireOwnerPage } from "@/lib/auth/session";
import { listProfiles } from "@/lib/admin/data";
import { removeUser, updateUser } from "@/app/admin/_actions/users";
import { AdminPage, Card } from "@/components/admin/ui";
import { ConfirmAction, InlineAction } from "@/components/admin/confirm-action";
import { InviteForm } from "@/components/admin/invite-form";

export default async function UsersPage() {
  const me = await requireOwnerPage();
  const users = await listProfiles();
  return (
    <AdminPage title="Utenti" description="Chi può accedere all’area riservata. Titolare: accesso completo. Editor: contenuti, immagini e richieste; non può modificare dati dell’attività, utenti e sicurezza.">
      <Card title="Invita un nuovo utente">
        <InviteForm />
        <p className="mt-3 text-xs text-muted-strong">La persona riceverà un’email per impostare la propria password. Non è possibile registrarsi autonomamente.</p>
      </Card>
      <ul className="mt-6 divide-y divide-sand border border-sand bg-white">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-espresso">
                {u.full_name ?? u.email} {u.id === me.id ? <span className="text-xs text-muted-strong">(tu)</span> : null}
              </p>
              <p className="text-xs text-muted-strong">
                {u.email} · {u.role === "owner" ? "Titolare" : "Editor"} · {u.is_active ? "Attivo" : "Disattivato"}
              </p>
            </div>
            {u.id !== me.id ? (
              <div className="flex flex-wrap gap-1">
                <InlineAction action={updateUser.bind(null, u.id, { role: u.role === "owner" ? "editor" : "owner" })} label={u.role === "owner" ? "Rendi editor" : "Rendi titolare"}>
                  {u.role === "owner" ? "Rendi editor" : "Rendi titolare"}
                </InlineAction>
                <InlineAction action={updateUser.bind(null, u.id, { is_active: !u.is_active })} label={u.is_active ? "Disattiva" : "Riattiva"}>
                  {u.is_active ? "Disattiva" : "Riattiva"}
                </InlineAction>
                <ConfirmAction
                  action={removeUser.bind(null, u.id)}
                  label="Rimuovi"
                  className="inline-flex min-h-9 items-center px-2 text-xs font-semibold text-danger hover:underline"
                  title="Rimuovere l'utente?"
                  message={`${u.email} perderà l'accesso e l'account verrà eliminato.`}
                  confirmLabel="Rimuovi"
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}
