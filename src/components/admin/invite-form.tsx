"use client";

import { useActionState } from "react";
import { inviteUser } from "@/app/admin/_actions/users";
import { IDLE } from "@/lib/admin/form-state";
import { Notice, adminButton } from "./ui";

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteUser, IDLE);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_10rem_auto] sm:items-end">
      <div className="sm:col-span-4">
        {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
        {state.status === "success" ? <Notice tone="success">{state.message}</Notice> : null}
      </div>
      <div>
        <label htmlFor="inv-email" className="field-label">
          Email
        </label>
        <input id="inv-email" name="email" type="email" required aria-invalid={Boolean(errors.email)} className="field-input" />
      </div>
      <div>
        <label htmlFor="inv-name" className="field-label">
          Nome
        </label>
        <input id="inv-name" name="full_name" className="field-input" />
      </div>
      <div>
        <label htmlFor="inv-role" className="field-label">
          Ruolo
        </label>
        <select id="inv-role" name="role" defaultValue="editor" className="field-input">
          <option value="editor">Editor</option>
          <option value="owner">Titolare</option>
        </select>
      </div>
      <button className={adminButton.primary} disabled={pending}>
        {pending ? "Invio…" : "Invita"}
      </button>
    </form>
  );
}
