import { notFound } from "next/navigation";
import { clientEntity, getEntity } from "@/lib/admin/entities";
import { loadOptions } from "@/lib/admin/data";
import { saveEntity } from "@/app/admin/_actions/content";
import { AdminPage } from "@/components/admin/ui";
import { EntityForm } from "@/components/admin/entity-form";

export default async function NewEntityPage({ params }: { params: Promise<{ entity: string }> }) {
  const { entity: key } = await params;
  const entity = getEntity(key);
  if (!entity) notFound();
  const sources = entity.groups.flatMap((g) => g.fields).flatMap((f) => (f.type === "relation" ? [f.source] : []));
  const options = await loadOptions(sources);
  const defaults: Record<string, unknown> = { status: "draft", display_order: 0 };
  if (entity.key === "testimonials") defaults.source = "google";
  if (entity.key === "gallery") defaults.kind = "before_after";
  return (
    <AdminPage title={`Nuovo: ${entity.labelSingular.toLowerCase()}`} back={{ href: `/admin/${entity.key}`, label: entity.label }}>
      <EntityForm entity={clientEntity(entity)} action={saveEntity.bind(null, entity.key, null)} values={defaults} options={options} isNew />
    </AdminPage>
  );
}
