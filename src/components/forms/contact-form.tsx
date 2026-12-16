"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { sendEnquiry } from "@/app/(website)/(pages)/contact/actions";
import { ENQUIRY_CATEGORIES } from "@/lib/validation/schemas";
import type { EnquiryResult } from "@/lib/enquiries/submit";
import { buttonStyles } from "@/components/ui/button-styles";
import { trackEvent } from "@/lib/analytics/track";
import { cn } from "@/lib/cn";

function Field({
  label,
  name,
  error,
  required,
  children,
  hint,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-espresso-soft">
        {label}
        {required ? <span aria-hidden="true" className="text-mocha"> *</span> : <span className="font-normal normal-case tracking-normal text-muted-strong"> (facoltativo)</span>}
      </label>
      <div className="mt-2">{children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}</div>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-muted-strong">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errId} className="mt-1.5 text-sm text-danger" data-field-error={name}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "w-full border-0 border-b border-espresso/30 bg-transparent px-0 py-3 text-base text-espresso placeholder:text-muted transition-colors focus:border-espresso focus:outline-none focus-visible:outline-none focus:ring-0 aria-[invalid=true]:border-danger";

export function ContactForm({ defaultCategory }: { defaultCategory?: string }) {
  const [state, action, pending] = useActionState<EnquiryResult, FormData>(sendEnquiry, { status: "idle" });
  const [startedAt, setStartedAt] = useState(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const values = state.status === "error" ? (state.values ?? {}) : {};

  useEffect(() => {
    // Timestamp is set on the client after mount (anti-bot timing check).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
    if (state.status === "success") trackEvent("generate_lead", { form: "contact" });
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border border-sand bg-white/60 p-8 outline-none sm:p-12" data-testid="enquiry-success">
        <p className="eyebrow text-mocha">Messaggio inviato</p>
        <p className="mt-4 font-display text-4xl text-espresso">Grazie. Ti risponderemo al più presto.</p>
        <p className="mt-4 text-muted-strong">Se hai indicato un indirizzo email valido, riceverai una conferma automatica.</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-8" aria-describedby="form-required-note">
      <p id="form-required-note" className="text-xs text-muted-strong">
        I campi contrassegnati con * sono obbligatori.
      </p>
      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        {state.status === "error" ? (
          <p role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger">
            {state.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <Field label="Nome e cognome" name="name" required error={errors.name}>
          {(p) => <input {...p} name="name" autoComplete="name" required maxLength={120} defaultValue={values.name} className={inputClass} />}
        </Field>
        <Field label="Email" name="email" required error={errors.email}>
          {(p) => <input {...p} type="email" name="email" autoComplete="email" inputMode="email" required maxLength={254} defaultValue={values.email} className={inputClass} />}
        </Field>
        <Field label="Telefono" name="phone" error={errors.phone}>
          {(p) => <input {...p} type="tel" name="phone" autoComplete="tel" inputMode="tel" maxLength={40} defaultValue={values.phone} className={inputClass} />}
        </Field>
        <Field label="Argomento" name="category" error={errors.category}>
          {(p) => (
            <select {...p} name="category" defaultValue={values.category ?? defaultCategory ?? "general"} className={cn(inputClass, "cursor-pointer")}>
              {ENQUIRY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Field label="Messaggio" name="message" required error={errors.message} hint="Per prenotare un appuntamento usa il pulsante «Prenota»: è il modo più rapido.">
        {(p) => <textarea {...p} name="message" required rows={5} minLength={10} maxLength={4000} defaultValue={values.message} className={cn(inputClass, "resize-y")} />}
      </Field>

      {/* Honeypot (hidden from people and assistive tech) */}
      <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Azienda
          <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input type="hidden" name="startedAt" value={startedAt || ""} />

      <div className="space-y-4 border-t border-espresso/15 pt-8">
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-espresso-soft">
            <input
              type="checkbox"
              name="privacy"
              required
              aria-invalid={Boolean(errors.privacy)}
              aria-describedby={errors.privacy ? "privacy-err" : undefined}
              className="mt-1 h-4 w-4 shrink-0 accent-espresso"
            />
            <span>
              Ho letto l&apos;
              <Link href="/privacy" className="underline underline-offset-2" target="_blank">
                informativa sulla privacy
              </Link>{" "}
              relativa al trattamento dei miei dati per rispondere a questa richiesta. <span aria-hidden="true" className="text-mocha">*</span>
            </span>
          </label>
          {errors.privacy ? (
            <p id="privacy-err" className="mt-1.5 pl-7 text-sm text-danger" data-field-error="privacy">
              {errors.privacy}
            </p>
          ) : null}
        </div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-espresso-soft">
          <input type="checkbox" name="marketing" className="mt-1 h-4 w-4 shrink-0 accent-espresso" />
          <span>Facoltativo: desidero ricevere occasionalmente novità e proposte del salone. Puoi revocare il consenso in qualsiasi momento.</span>
        </label>
      </div>

      <button type="submit" disabled={pending || !startedAt} className={buttonStyles("primary", "lg", "w-full sm:w-auto")}>
        {pending ? "Invio in corso…" : "Invia il messaggio"}
      </button>
    </form>
  );
}
