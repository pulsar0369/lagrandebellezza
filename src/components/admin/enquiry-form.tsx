"use client";

import { useActionState } from "react";
import { updateEnquiry } from "@/app/admin/_actions/enquiries";
import { IDLE } from "@/lib/admin/form-state";
import { Notice, adminButton } from "./ui";

export function EnquiryForm({ id, status, notes }: { id: string; status: string; notes: string | null }) {
  const [state, action, pending] = useActionState(updateEnquiry, IDLE);
  return (
    <form action={action} className="space-y-5">
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "success" ? <Notice tone="success">{state.message}</Notice> : null}
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="status" className="field-label">
          Stato
        </label>
        <select id="status" name="status" defaultValue={status} className="field-input">
          <option value="new">Nuova</option>
          <option value="in_progress">In lavorazione</option>
          <option value="contacted">Contattata</option>
          <option value="closed">Chiusa</option>
        </select>
      </div>
      <div>
        <label htmlFor="internal_notes" className="field-label">
          Note interne
        </label>
        <textarea id="internal_notes" name="internal_notes" rows={6} maxLength={5000} defaultValue={notes ?? ""} className="field-input" />
        <p className="mt-1.5 text-xs text-muted-strong">Visibili solo al personale. Evita dati sensibili (es. salute).</p>
      </div>
      <button className={adminButton.primary} disabled={pending}>
        {pending ? "Salvataggio…" : "Salva"}
      </button>
    </form>
  );
}
