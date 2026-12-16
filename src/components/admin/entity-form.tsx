"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import type { ClientEntity, FieldDef, OptionSource } from "@/lib/admin/entities";
import { IDLE, type FormState } from "@/lib/admin/form-state";
import { prepareFormImages } from "@/lib/admin/resize-client";
import { slugify } from "@/lib/validation/schemas";
import { ImageField } from "./image-field";
import { Notice, adminButton } from "./ui";
import { cn } from "@/lib/cn";

type Values = Record<string, unknown>;
type Options = Partial<Record<OptionSource, Array<{ value: string; label: string }>>>;

function toLocalInput(iso: unknown): string {
  if (typeof iso !== "string" || !iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function str(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.join(", ");
  return String(v);
}

function DateTimeField({ field, value, error }: { field: Extract<FieldDef, { type: "datetime" }>; value: unknown; error?: string }) {
  const [iso, setIso] = useState(typeof value === "string" ? value : "");
  return (
    <>
      <input
        id={`f-${field.name}`}
        type="datetime-local"
        defaultValue={toLocalInput(value)}
        aria-invalid={Boolean(error)}
        className="field-input"
        onChange={(e) => setIso(e.target.value ? new Date(e.target.value).toISOString() : "")}
      />
      {/* Submitted value is an absolute ISO timestamp (no server timezone ambiguity). */}
      <input type="hidden" name={field.name} value={iso} />
    </>
  );
}

function FieldControl({ field, values, options, error, isNew }: { field: FieldDef; values: Values; options: Options; error?: string; isNew: boolean }) {
  const id = `f-${field.name}`;
  const common = { id, name: field.name, "aria-invalid": Boolean(error), "aria-describedby": "help" in field && field.help ? `${id}-help` : undefined };
  const value = values[field.name];

  switch (field.type) {
    case "text":
      return <input {...common} defaultValue={str(value)} maxLength={field.maxLength} required={field.required} placeholder={field.placeholder} className="field-input" />;
    case "slug":
      return <input {...common} defaultValue={str(value)} maxLength={80} required data-slug-from={isNew ? field.from : undefined} pattern="[a-z0-9]+(-[a-z0-9]+)*" className="field-input font-mono text-sm" />;
    case "url":
      return <input {...common} type="url" inputMode="url" defaultValue={str(value)} placeholder={field.placeholder} className="field-input" />;
    case "textarea":
      return <textarea {...common} defaultValue={str(value)} rows={field.rows ?? 4} maxLength={field.maxLength} required={field.required} className={cn("field-input", field.markdown && "font-mono text-[0.85rem] leading-relaxed")} />;
    case "number":
      return <input {...common} type="number" inputMode="decimal" step={field.step ?? "1"} min={field.min} defaultValue={str(value)} className="field-input" />;
    case "date":
      return <input {...common} type="date" defaultValue={str(value).slice(0, 10)} className="field-input" />;
    case "datetime":
      return <DateTimeField field={field} value={value} error={error} />;
    case "select":
      return (
        <select {...common} defaultValue={str(value) || field.options[0]?.value} className="field-input">
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "relation":
      return (
        <select {...common} defaultValue={str(value)} className="field-input">
          <option value="">— Nessuna —</option>
          {(options[field.source] ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "status":
      return (
        <select {...common} defaultValue={str(value) || "draft"} className="field-input">
          <option value="draft">Bozza (non visibile)</option>
          <option value="published">Pubblicato</option>
          <option value="archived">Archiviato</option>
        </select>
      );
    case "tags":
      return <input {...common} defaultValue={str(value)} className="field-input" />;
    default:
      return null;
  }
}

export function EntityForm({
  entity,
  action,
  values,
  options,
  isNew,
  publicUrl,
}: {
  entity: ClientEntity;
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  values: Values;
  options: Options;
  isNew: boolean;
  publicUrl?: string | null;
}) {
  const [state, formAction] = useActionState(action, IDLE);
  const [preparing, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const slugTouched = useRef(!isNew);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          const prepared = await prepareFormImages(fd);
          formAction(prepared);
        });
      }}
      onInput={(e) => {
        const target = e.target as HTMLInputElement;
        const slugInput = formRef.current?.querySelector<HTMLInputElement>("input[data-slug-from]");
        if (!slugInput) return;
        if (target === slugInput) slugTouched.current = true;
        else if (!slugTouched.current && target.name === slugInput.dataset.slugFrom) slugInput.value = slugify(target.value);
      }}
      className="space-y-8"
    >
      <div ref={statusRef} tabIndex={-1} className="outline-none" aria-live="polite">
        {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
        {state.status === "success" ? <Notice tone="success">{state.message}</Notice> : null}
      </div>

      {entity.groups.map((group) => (
        <fieldset key={group.title} className="border border-sand bg-white p-5 sm:p-7">
          <legend className="px-2 text-xs font-semibold uppercase tracking-[0.16em] text-espresso-soft">{group.title}</legend>
          {group.description ? <p className="mb-5 text-sm text-muted-strong">{group.description}</p> : null}
          <div className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => {
              const error = errors[field.name] ?? (field.type === "image" && field.altField ? errors[field.altField] : undefined);
              if (field.type === "image") {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <ImageField
                      name={field.name}
                      label={field.label}
                      current={(values[field.name] as string | null) ?? null}
                      altName={field.altField}
                      altValue={field.altField ? (values[field.altField] as string | null) : null}
                      required={field.required}
                      help={field.help}
                      error={error}
                    />
                  </div>
                );
              }
              if (field.type === "checkbox") {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <label className="flex cursor-pointer items-start gap-3 text-sm text-espresso">
                      <input type="checkbox" name={field.name} defaultChecked={Boolean(values[field.name])} aria-invalid={Boolean(error)} className="mt-0.5 h-4 w-4 accent-espresso" />
                      <span>
                        {field.label}
                        {field.help ? <span className="mt-1 block text-xs text-muted-strong">{field.help}</span> : null}
                      </span>
                    </label>
                    {error ? <p className="mt-1 pl-7 text-sm text-danger">{error}</p> : null}
                  </div>
                );
              }
              const half = "width" in field && field.width === "half";
              return (
                <div key={field.name} className={half ? "" : "sm:col-span-2"}>
                  <label htmlFor={`f-${field.name}`} className="field-label">
                    {field.label}
                    {"required" in field && field.required ? <span className="text-mocha"> *</span> : null}
                  </label>
                  <FieldControl field={field} values={values} options={options} error={error} isNew={isNew} />
                  {"help" in field && field.help ? (
                    <p id={`f-${field.name}-help`} className="mt-1.5 text-xs text-muted-strong">
                      {field.help}
                    </p>
                  ) : null}
                  {error ? <p className="mt-1.5 text-sm text-danger">{error}</p> : null}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-sand bg-[#FAF7F2]/95 px-4 py-4 backdrop-blur sm:mx-0 sm:px-0">
        <button type="submit" className={adminButton.primary} disabled={preparing}>
          {preparing ? "Salvataggio…" : isNew ? `Crea ${entity.labelSingular.toLowerCase()}` : "Salva modifiche"}
        </button>
        <Link href={`/admin/${entity.key}`} className={adminButton.secondary}>
          Torna all&apos;elenco
        </Link>
        {publicUrl ? (
          <Link href={publicUrl} target="_blank" className={adminButton.ghost}>
            Vedi sul sito ↗
          </Link>
        ) : null}
      </div>
    </form>
  );
}
