import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Upload } from "lucide-react";
import { getEntity } from "@/lib/admin/entities";
import { listEntityRows } from "@/lib/admin/data";
import { moveEntity, setEntityStatus } from "@/app/admin/_actions/content";
import { publicImageUrl } from "@/lib/storage";
import { AdminPage, Notice, StatusBadge, adminButton } from "@/components/admin/ui";
import { InlineAction } from "@/components/admin/confirm-action";

type Props = { params: Promise<{ entity: string }>; searchParams: Promise<{ status?: string; q?: string; deleted?: string }> };

export default async function EntityListPage({ params, searchParams }: Props) {
  const [{ entity: key }, sp] = await Promise.all([params, searchParams]);
  const entity = getEntity(key);
  if (!entity) notFound();
  const rows = await listEntityRows(entity, { status: sp.status, q: sp.q });
  const canReorder = entity.list.orderBy === "display_order" && !sp.status && !sp.q;

  return (
    <AdminPage
      title={entity.label}
      description={entity.description}
      actions={
        <>
          {entity.key === "gallery" ? (
            <Link href="/admin/gallery-upload" className={adminButton.secondary}>
              <Upload aria-hidden="true" className="size-4" /> Caricamento multiplo
            </Link>
          ) : null}
          <Link href={`/admin/${entity.key}/new`} className={adminButton.primary}>
            <Plus aria-hidden="true" className="size-4" /> Nuovo
          </Link>
        </>
      }
    >
      {sp.deleted ? (
        <div className="mb-6">
          <Notice tone="success">Elemento eliminato.</Notice>
        </div>
      ) : null}

      <form className="mb-6 flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="q" className="field-label">
            Cerca
          </label>
          <input id="q" name="q" defaultValue={sp.q ?? ""} className="field-input w-64" />
        </div>
        {entity.list.hasStatus ? (
          <div>
            <label htmlFor="status" className="field-label">
              Stato
            </label>
            <select id="status" name="status" defaultValue={sp.status ?? ""} className="field-input w-44">
              <option value="">Tutti</option>
              <option value="published">Pubblicati</option>
              <option value="draft">Bozze</option>
              <option value="archived">Archiviati</option>
            </select>
          </div>
        ) : null}
        <button className={adminButton.secondary}>Filtra</button>
      </form>

      {rows.length === 0 ? (
        <div className="border border-dashed border-sand bg-white p-10 text-center">
          <p className="font-display text-2xl text-espresso">Ancora nessun elemento.</p>
          <p className="mt-2 text-sm text-muted-strong">Crea il primo con il pulsante «Nuovo».</p>
        </div>
      ) : (
        <ul className="divide-y divide-sand border border-sand bg-white">
          {rows.map((row, i) => {
            const id = String(row.id);
            const title = String(row[entity.list.title] ?? "") || (entity.key === "gallery" ? "Senza titolo" : "—");
            const subtitle = entity.list.subtitle ? String(row[entity.list.subtitle] ?? "") : "";
            const img = entity.list.image ? publicImageUrl(row[entity.list.image] as string | null) : null;
            const status = String(row.status ?? "");
            const scheduled = row._scheduled === true;
            const missingAlt = entity.key === "gallery" && !row.image_alt;
            return (
              <li key={id} className="flex items-center gap-4 p-3 sm:p-4">
                {entity.list.image ? (
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden bg-ivory">
                    {img ? <Image src={img} alt="" fill sizes="48px" className="object-cover" /> : null}
                  </div>
                ) : null}
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/${entity.key}/${id}`} className="font-medium text-espresso hover:underline">
                    {title}
                  </Link>
                  {subtitle ? <p className="truncate text-xs text-muted-strong">{subtitle}</p> : null}
                  {missingAlt ? <p className="text-xs text-mocha">Manca il testo alternativo</p> : null}
                </div>
                {entity.list.hasStatus ? <StatusBadge status={status} scheduled={scheduled} /> : null}
                {entity.list.hasStatus && status !== "published" ? (
                  <InlineAction action={setEntityStatus.bind(null, entity.key, id, "published")} label={`Pubblica ${title}`} className={`${adminButton.ghost} hidden sm:inline-flex`}>
                    Pubblica
                  </InlineAction>
                ) : null}
                {entity.list.hasStatus && status === "published" ? (
                  <InlineAction action={setEntityStatus.bind(null, entity.key, id, "draft")} label={`Rendi bozza ${title}`} className={`${adminButton.ghost} hidden sm:inline-flex`}>
                    Nascondi
                  </InlineAction>
                ) : null}
                {canReorder ? (
                  <div className="flex">
                    <InlineAction action={moveEntity.bind(null, entity.key, id, "up")} label={`Sposta su ${title}`}>
                      <ArrowUp aria-hidden="true" className={`size-4 ${i === 0 ? "opacity-30" : ""}`} />
                    </InlineAction>
                    <InlineAction action={moveEntity.bind(null, entity.key, id, "down")} label={`Sposta giù ${title}`}>
                      <ArrowDown aria-hidden="true" className={`size-4 ${i === rows.length - 1 ? "opacity-30" : ""}`} />
                    </InlineAction>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </AdminPage>
  );
}
