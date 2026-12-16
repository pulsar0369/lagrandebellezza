"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { publicImageUrl } from "@/lib/storage";

export function ImageField({
  name,
  label,
  current,
  altName,
  altValue,
  required,
  help,
  error,
}: {
  name: string;
  label: string;
  current: string | null;
  altName?: string;
  altValue?: string | null;
  required?: boolean;
  help?: string;
  error?: string;
}) {
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const currentUrl = publicImageUrl(current);

  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  const shown = preview ?? (removed ? null : currentUrl);

  return (
    <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
      <div className="relative aspect-[4/5] w-40 overflow-hidden border border-sand bg-ivory">
        {shown ? (
          preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={shown} alt="Anteprima" className="h-full w-full object-cover" />
          ) : (
            <Image src={shown} alt="Immagine attuale" fill sizes="160px" className="object-cover" />
          )
        ) : (
          <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-muted-strong">Nessuna immagine</span>
        )}
      </div>
      <div className="space-y-3">
        <label htmlFor={id} className="field-label">
          {label}
          {required ? <span className="text-mocha"> *</span> : null}
        </label>
        <input
          id={id}
          type="file"
          name={`${name}__file`}
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-help`}
          className="block w-full text-sm file:mr-3 file:border file:border-espresso/25 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-[0.12em] file:text-espresso hover:file:border-espresso"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
        <p id={`${id}-help`} className="text-xs text-muted-strong">
          {help ?? "JPG, PNG, WebP o AVIF, almeno 400×400 px. Le foto vengono ottimizzate e i metadati (es. posizione GPS) rimossi."}
        </p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {current && !required ? (
          <label className="flex items-center gap-2 text-sm text-espresso-soft">
            <input type="checkbox" name={`${name}__remove`} onChange={(e) => setRemoved(e.target.checked)} className="accent-espresso" />
            Rimuovi l&apos;immagine attuale
          </label>
        ) : null}
        {altName ? (
          <div>
            <label htmlFor={`${id}-alt`} className="field-label">
              Testo alternativo (descrizione per accessibilità e SEO)
            </label>
            <input id={`${id}-alt`} name={altName} defaultValue={altValue ?? ""} maxLength={200} className="field-input" placeholder="Es. Balayage caramello su capelli lunghi mossi" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
