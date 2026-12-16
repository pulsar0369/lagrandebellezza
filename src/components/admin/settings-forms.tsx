"use client";

import { useActionState, useState, useTransition, type ReactNode } from "react";
import { saveBusinessSettings, saveContentSettings } from "@/app/admin/_actions/settings";
import { IDLE, type FormState } from "@/lib/admin/form-state";
import { prepareFormImages } from "@/lib/admin/resize-client";
import { WEEK_DAYS } from "@/config/site";
import type { OpeningHours } from "@/lib/validation/schemas";
import { ImageField } from "./image-field";
import { Notice, adminButton } from "./ui";

type Settings = Record<string, unknown>;

function Text({ name, label, s, errors, help, placeholder, textarea, rows, maxLength, half }: {
  name: string; label: string; s: Settings; errors: Record<string, string>; help?: string; placeholder?: string; textarea?: boolean; rows?: number; maxLength?: number; half?: boolean;
}) {
  const v = s[name] === null || s[name] === undefined ? "" : String(s[name]);
  return (
    <div className={half ? "" : "sm:col-span-2"}>
      <label htmlFor={`s-${name}`} className="field-label">
        {label}
      </label>
      {textarea ? (
        <textarea id={`s-${name}`} name={name} defaultValue={v} rows={rows ?? 4} maxLength={maxLength} placeholder={placeholder} aria-invalid={Boolean(errors[name])} className="field-input" />
      ) : (
        <input id={`s-${name}`} name={name} defaultValue={v} maxLength={maxLength} placeholder={placeholder} aria-invalid={Boolean(errors[name])} className="field-input" />
      )}
      {help ? <p className="mt-1.5 text-xs text-muted-strong">{help}</p> : null}
      {errors[name] ? <p className="mt-1.5 text-sm text-danger">{errors[name]}</p> : null}
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="border border-sand bg-white p-5 sm:p-7">
      <legend className="px-2 text-xs font-semibold uppercase tracking-[0.16em] text-espresso-soft">{title}</legend>
      {description ? <p className="mb-5 text-sm text-muted-strong">{description}</p> : null}
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function useImageAction(action: (p: FormState, fd: FormData) => Promise<FormState>) {
  const [state, formAction] = useActionState(action, IDLE);
  const [pending, start] = useTransition();
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => formAction(await prepareFormImages(fd)));
  };
  return { state, pending, onSubmit };
}

export function ContentSettingsForm({ settings }: { settings: Settings }) {
  const { state, pending, onSubmit } = useImageAction(saveContentSettings);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const s = settings;
  const img = (name: string, alt: string, label: string) => (
    <div className="sm:col-span-2">
      <ImageField name={name} label={label} current={(s[name] as string | null) ?? null} altName={alt} altValue={(s[alt] as string | null) ?? null} />
    </div>
  );
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" id="content">
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "success" ? <Notice tone="success">{state.message}</Notice> : null}
      <p className="text-sm text-muted-strong">I campi vuoti usano il testo predefinito del sito.</p>
      <Section title="Apertura homepage (hero)">
        <Text s={s} errors={errors} name="hero_eyebrow" label="Sopratitolo" maxLength={120} half />
        <Text s={s} errors={errors} name="hero_title" label="Titolo" maxLength={160} half placeholder="La bellezza è un’arte." />
        <Text s={s} errors={errors} name="hero_subtitle" label="Sottotitolo" maxLength={200} />
        <Text s={s} errors={errors} name="hero_text" label="Testo" textarea rows={2} maxLength={400} />
        <Text s={s} errors={errors} name="hero_primary_cta" label="Pulsante principale" maxLength={40} half />
        <Text s={s} errors={errors} name="hero_secondary_cta" label="Pulsante secondario" maxLength={40} half />
        {img("hero_image_path", "hero_image_alt", "Foto di apertura (orizzontale, almeno 2000 px)")}
      </Section>
      <Section title="Manifesto">
        <Text s={s} errors={errors} name="manifesto_title" label="Titolo" maxLength={160} />
        <Text s={s} errors={errors} name="manifesto_body" label="Testo" textarea rows={6} maxLength={3000} help="Riga vuota = nuovo paragrafo." />
        {img("manifesto_image_path", "manifesto_image_alt", "Immagine")}
      </Section>
      <Section title="Filosofia">
        <Text s={s} errors={errors} name="philosophy_title" label="Titolo" maxLength={160} />
        <Text s={s} errors={errors} name="philosophy_body" label="Testo" textarea rows={5} maxLength={3000} />
        {img("philosophy_image_path", "philosophy_image_alt", "Immagine")}
      </Section>
      <Section title="Pagina «Il salone»">
        <Text s={s} errors={errors} name="about_title" label="Titolo" maxLength={160} />
        <Text s={s} errors={errors} name="about_intro" label="Introduzione" textarea rows={2} maxLength={400} />
        <Text s={s} errors={errors} name="about_body" label="Testo" textarea rows={8} maxLength={6000} />
        {img("about_image_path", "about_image_alt", "Foto degli interni")}
      </Section>
      <Section title="Invito alla prenotazione e footer">
        <Text s={s} errors={errors} name="booking_cta_title" label="Titolo invito" maxLength={160} />
        <Text s={s} errors={errors} name="booking_cta_text" label="Testo invito" textarea rows={2} maxLength={400} />
        <Text s={s} errors={errors} name="tagline" label="Slogan" maxLength={160} half />
        <Text s={s} errors={errors} name="footer_note" label="Frase nel footer" maxLength={300} half />
      </Section>
      <Section title="SEO predefinita">
        <Text s={s} errors={errors} name="seo_default_title" label="Titolo (max 70)" maxLength={70} />
        <Text s={s} errors={errors} name="seo_default_description" label="Descrizione (max 170)" textarea rows={2} maxLength={170} />
        <div className="sm:col-span-2">
          <ImageField name="og_image_path" label="Immagine per la condivisione social (1200×630)" current={(s.og_image_path as string | null) ?? null} />
        </div>
      </Section>
      <button className={adminButton.primary} disabled={pending}>
        {pending ? "Salvataggio…" : "Salva contenuti"}
      </button>
    </form>
  );
}

const EMPTY_DAY = { closed: true, open: "", close: "", open2: "", close2: "" };

function HoursEditor({ initial }: { initial: OpeningHours | null }) {
  const [hours, setHours] = useState<OpeningHours>(() =>
    WEEK_DAYS.map((d) => ({ day: d.key, ...EMPTY_DAY, ...(initial?.find((h) => h.day === d.key) ?? {}) })),
  );
  const update = (i: number, patch: Partial<OpeningHours[number]>) => setHours((h) => h.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  return (
    <div className="sm:col-span-2">
      <p className="field-label">Orari di apertura</p>
      <p className="mb-3 text-xs text-muted-strong">Lascia «Chiuso» per i giorni di chiusura. Seconda fascia facoltativa (es. pausa pranzo).</p>
      <input type="hidden" name="opening_hours_json" value={JSON.stringify(hours)} />
      <div className="divide-y divide-sand border border-sand">
        {hours.map((h, i) => (
          <div key={h.day} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
            <span className="w-24 font-medium">{WEEK_DAYS[i].label}</span>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={h.closed} onChange={(e) => update(i, { closed: e.target.checked })} className="accent-espresso" /> Chiuso
            </label>
            {!h.closed ? (
              <>
                <input type="time" aria-label={`${WEEK_DAYS[i].label} apertura`} value={h.open} onChange={(e) => update(i, { open: e.target.value })} className="field-input w-28 py-1" />
                <span>–</span>
                <input type="time" aria-label={`${WEEK_DAYS[i].label} chiusura`} value={h.close} onChange={(e) => update(i, { close: e.target.value })} className="field-input w-28 py-1" />
                <span className="text-muted-strong">e</span>
                <input type="time" aria-label={`${WEEK_DAYS[i].label} riapertura`} value={h.open2} onChange={(e) => update(i, { open2: e.target.value })} className="field-input w-28 py-1" />
                <span>–</span>
                <input type="time" aria-label={`${WEEK_DAYS[i].label} chiusura serale`} value={h.close2} onChange={(e) => update(i, { close2: e.target.value })} className="field-input w-28 py-1" />
              </>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BusinessSettingsForm({ settings, canEdit }: { settings: Settings; canEdit: boolean }) {
  const { state, pending, onSubmit } = useImageAction(saveBusinessSettings);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const s = settings;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" id="business">
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "success" ? <Notice tone="success">{state.message}</Notice> : null}
      {!canEdit ? <Notice tone="info">Solo il titolare può modificare questi dati.</Notice> : null}
      <fieldset disabled={!canEdit} className="space-y-6">
        <Section title="Prenotazioni Fresha" description="Incolla il link ufficiale della pagina di prenotazione Fresha del salone.">
          <Text s={s} errors={errors} name="fresha_booking_url" label="Link di prenotazione Fresha" placeholder="https://www.fresha.com/…" />
        </Section>
        <Section title="Identità">
          <Text s={s} errors={errors} name="salon_name" label="Nome del salone" maxLength={120} />
          <div className="sm:col-span-2">
            <ImageField name="logo_path" label="Logo ufficiale (PNG/WebP con trasparenza)" current={(s.logo_path as string | null) ?? null} help="Almeno 64 px. Fino al caricamento viene mostrato il nome in caratteri tipografici." />
          </div>
        </Section>
        <Section title="Contatti e indirizzo" description="Inserisci solo dati confermati: appaiono sul sito e su Google.">
          <Text s={s} errors={errors} name="address_line" label="Indirizzo (via e numero)" maxLength={200} />
          <Text s={s} errors={errors} name="postal_code" label="CAP" maxLength={10} half />
          <Text s={s} errors={errors} name="city" label="Comune" maxLength={80} half />
          <Text s={s} errors={errors} name="province" label="Provincia (sigla)" maxLength={4} half />
          <Text s={s} errors={errors} name="phone" label="Telefono" maxLength={40} half />
          <Text s={s} errors={errors} name="whatsapp" label="WhatsApp (facoltativo)" maxLength={40} half />
          <Text s={s} errors={errors} name="email" label="Email pubblica" half />
          <Text s={s} errors={errors} name="latitude" label="Latitudine (facoltativa)" half help="Da Google Maps: tasto destro sul salone." />
          <Text s={s} errors={errors} name="longitude" label="Longitudine (facoltativa)" half />
          <HoursEditor initial={(s.opening_hours as OpeningHours | null) ?? null} />
        </Section>
        <Section title="Link">
          <Text s={s} errors={errors} name="instagram_url" label="Instagram" placeholder="https://www.instagram.com/…" half />
          <Text s={s} errors={errors} name="facebook_url" label="Facebook" half />
          <Text s={s} errors={errors} name="tiktok_url" label="TikTok" half />
          <Text s={s} errors={errors} name="google_maps_url" label="Google Maps (scheda del salone)" half />
          <Text s={s} errors={errors} name="google_reviews_url" label="Recensioni Google" half />
        </Section>
        <Section title="Dati legali" description="Obbligatori per legge sul sito di un'attività commerciale.">
          <Text s={s} errors={errors} name="legal_company_name" label="Ragione sociale" maxLength={200} />
          <Text s={s} errors={errors} name="legal_vat_number" label="Partita IVA" maxLength={30} half />
          <Text s={s} errors={errors} name="legal_rea" label="REA (se applicabile)" maxLength={60} half />
          <Text s={s} errors={errors} name="legal_address" label="Sede legale (se diversa)" maxLength={300} />
        </Section>
        {canEdit ? (
          <button className={adminButton.primary} disabled={pending}>
            {pending ? "Salvataggio…" : "Salva dati attività"}
          </button>
        ) : null}
      </fieldset>
    </form>
  );
}
