"use client";

import Link from "next/link";
import { useState } from "react";
import { uploadGalleryDraft } from "@/app/admin/_actions/content";
import { prepareImageForUpload } from "@/lib/admin/resize-client";
import { adminButton, Notice } from "./ui";

type Item = { name: string; state: "waiting" | "uploading" | "done" | "error"; message?: string; id?: string };

export function BulkUpload({ categories }: { categories: Array<{ value: string; label: string }> }) {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState("");

  async function start(files: FileList) {
    const list = Array.from(files).slice(0, 40);
    setItems(list.map((f) => ({ name: f.name, state: "waiting" })));
    setBusy(true);
    // Sequential uploads keep each request under the hosting body limit.
    for (let i = 0; i < list.length; i++) {
      setItems((prev) => prev.map((it, j) => (j === i ? { ...it, state: "uploading" } : it)));
      const fd = new FormData();
      fd.append("file", await prepareImageForUpload(list[i]));
      fd.append("title", list[i].name);
      fd.append("category_id", category);
      const res = await uploadGalleryDraft(fd);
      setItems((prev) => prev.map((it, j) => (j === i ? (res.ok ? { ...it, state: "done", id: res.id } : { ...it, state: "error", message: res.message }) : it)));
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <Notice tone="info">
        Le foto vengono salvate come <strong>bozze</strong>. Per pubblicarle apri ciascuna, aggiungi il testo alternativo e conferma il consenso della cliente.
      </Notice>
      <div className="flex flex-wrap items-end gap-4 border border-sand bg-white p-5">
        <div>
          <label htmlFor="bulk-cat" className="field-label">
            Categoria (facoltativa)
          </label>
          <select id="bulk-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="field-input w-60" disabled={busy}>
            <option value="">— Nessuna —</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bulk-files" className="field-label">
            Foto (fino a 40)
          </label>
          <input
            id="bulk-files"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={busy}
            onChange={(e) => e.target.files && e.target.files.length && start(e.target.files)}
            className="text-sm file:mr-3 file:border file:border-espresso/25 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase"
          />
        </div>
      </div>
      {items.length ? (
        <ul className="divide-y divide-sand border border-sand bg-white" aria-live="polite">
          {items.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
              <span className="truncate">{it.name}</span>
              <span className={it.state === "error" ? "text-danger" : it.state === "done" ? "text-success" : "text-muted-strong"}>
                {it.state === "waiting" && "In attesa"}
                {it.state === "uploading" && "Caricamento…"}
                {it.state === "done" && it.id ? (
                  <Link href={`/admin/gallery/${it.id}`} className="underline">
                    Caricata · completa
                  </Link>
                ) : null}
                {it.state === "error" && (it.message ?? "Errore")}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {!busy && items.some((i) => i.state === "done") ? (
        <Link href="/admin/gallery?status=draft" className={adminButton.primary}>
          Vai alle bozze della galleria
        </Link>
      ) : null}
    </div>
  );
}
