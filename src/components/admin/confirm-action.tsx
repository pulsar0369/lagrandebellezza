"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import type { FormState } from "@/lib/admin/form-state";
import { adminButton } from "./ui";

/**
 * Button that asks for confirmation in an accessible <dialog> before running
 * a bound Server Action (used for deletions and other irreversible steps).
 */
export function ConfirmAction({
  action,
  label,
  title,
  message,
  confirmLabel = "Elimina",
  variant = "danger",
  className,
}: {
  action: () => Promise<FormState>;
  label: ReactNode;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: keyof typeof adminButton;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <button type="button" className={className ?? adminButton[variant]} onClick={() => { setError(null); ref.current?.showModal(); }}>
        {label}
      </button>
      <dialog ref={ref} className="m-auto w-[min(92vw,28rem)] border border-sand bg-white p-0 text-espresso backdrop:bg-espresso/40" aria-labelledby="confirm-title">
        <div className="p-6">
          <h2 id="confirm-title" className="font-display text-2xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-strong">{message}</p>
          {error ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
            </p>
          ) : null}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className={adminButton.secondary} onClick={() => ref.current?.close()} disabled={pending}>
              Annulla
            </button>
            <button
              type="button"
              className={adminButton.danger}
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await action();
                  if (result?.status === "error") setError(result.message);
                  else ref.current?.close();
                })
              }
            >
              {pending ? "Attendere…" : confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Small inline action button (no confirmation), e.g. publish / move. */
export function InlineAction({ action, children, label, className }: { action: () => Promise<FormState>; children: ReactNode; label: string; className?: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={error ?? label}
        disabled={pending}
        className={className ?? adminButton.ghost}
        onClick={() =>
          startTransition(async () => {
            const r = await action();
            setError(r?.status === "error" ? r.message : null);
          })
        }
      >
        {children}
      </button>
      {error ? (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      ) : null}
    </>
  );
}
