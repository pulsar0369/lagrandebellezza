"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, signIn, updatePassword } from "@/app/admin/_actions/auth";
import { IDLE } from "@/lib/admin/form-state";
import { Notice, adminButton } from "./ui";

export function LoginForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const [state, action, pending] = useActionState(signIn, IDLE);
  return (
    <form action={action} className="space-y-5">
      {linkError ? <Notice tone="error">Il link non è valido o è scaduto. Richiedine uno nuovo.</Notice> : null}
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field-input" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field-input" />
      </div>
      <button type="submit" disabled={pending} className={`${adminButton.primary} w-full`}>
        {pending ? "Accesso…" : "Accedi"}
      </button>
      <p className="text-center text-sm">
        <Link href="/admin/forgot-password" className="text-mocha underline underline-offset-4">
          Password dimenticata?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, IDLE);
  if (state.status === "success") return <Notice tone="success">{state.message}</Notice>;
  return (
    <form action={action} className="space-y-5">
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field-input" />
      </div>
      <button type="submit" disabled={pending} className={`${adminButton.primary} w-full`}>
        {pending ? "Invio…" : "Invia il link"}
      </button>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="text-mocha underline underline-offset-4">
          Torna all&apos;accesso
        </Link>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, IDLE);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  return (
    <form action={action} className="space-y-5">
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <div>
        <label htmlFor="password" className="field-label">
          Nuova password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} aria-invalid={Boolean(errors.password)} aria-describedby="pw-help" className="field-input" />
        <p id="pw-help" className="mt-1.5 text-xs text-muted-strong">
          Almeno 10 caratteri, con maiuscole, minuscole e numeri.
        </p>
      </div>
      <div>
        <label htmlFor="confirm" className="field-label">
          Conferma password
        </label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required aria-invalid={Boolean(errors.confirm)} className="field-input" />
      </div>
      <button type="submit" disabled={pending} className={`${adminButton.primary} w-full`}>
        {pending ? "Salvataggio…" : "Imposta password"}
      </button>
    </form>
  );
}
