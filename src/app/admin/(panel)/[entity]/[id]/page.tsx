import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { clientEntity, getEntity } from "@/lib/admin/entities";
import { getEntityRow, loadOptions } from "@/lib/admin/data";
import { deleteEntity, saveEntity } from "@/app/admin/_actions/content";
import { AdminPage, Notice } from "@/components/admin/ui";
import { EntityForm } from "@/components/admin/entity-form";
import { ConfirmAction } from "@/components/admin/confirm-action";

type Props = { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ created?: string }> };

export default async function EditEntityPage({ params, searchParams }: Props) {
  const [{ entity: key, id }, sp] = await Promise.all([params, searchParams]);
  const entity = getEntity(key);
  if (!entity) notFound();
  const row = await getEntityRow(entity, id);
  if (!row) notFound();
  const sources = entity.groups.flatMap((g) => g.fields).flatMap((f) => (f.type === "relation" ? [f.source] : []));
  const options = await loadOptions(sources);
  const title = String(row[entity.list.title] ?? "") || entity.labelSingular;

  return (
    <AdminPage
      title={title}
      back={{ href: `/admin/${entity.key}`, label: entity.label }}
      actions={
        <ConfirmAction
          action={deleteEntity.bind(null, entity.key, id)}
          label={
            <>
              <Trash2 aria-hidden="true" className="size-4" /> Elimina
            </>
          }
          title="Eliminare definitivamente?"
          message={`«${title}» e le sue immagini verranno eliminati. L'operazione non è reversibile.`}
        />
      }
    >
      {sp.created ? (
        <div className="mb-6">
          <Notice tone="success">Creato correttamente.</Notice>
        </div>
      ) : null}
      <EntityForm
        entity={clientEntity(entity)}
        action={saveEntity.bind(null, entity.key, id)}
        values={row}
        options={options}
        isNew={false}
        publicUrl={entity.publicPath?.(row) ?? null}
      />
    </AdminPage>
  );
}
