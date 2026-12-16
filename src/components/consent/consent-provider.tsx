"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  OPEN_PREFERENCES_EVENT,
  clearAnalyticsCookies,
  readConsentCookie,
  writeConsentCookie,
  type ConsentState,
} from "@/lib/analytics/consent";

type ConsentContextValue = {
  /** undefined while reading the cookie on the client */
  consent: ConsentState | null | undefined;
  preferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  save: (analytics: boolean) => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentState | null | undefined>(undefined);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    // Reading a browser-only cookie after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(readConsentCookie());
    const open = () => setPreferencesOpen(true);
    window.addEventListener(OPEN_PREFERENCES_EVENT, open);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, open);
  }, []);

  const save = useCallback((analytics: boolean) => {
    const previous = readConsentCookie();
    const next = writeConsentCookie(analytics);
    setConsent(next);
    setPreferencesOpen(false);
    if (previous?.analytics && !analytics) {
      clearAnalyticsCookies();
      // Fully unload GA after withdrawal.
      window.location.reload();
    }
  }, []);

  const value = useMemo(
    () => ({
      consent,
      preferencesOpen,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      save,
    }),
    [consent, preferencesOpen, save],
  );

  return <ConsentContext value={value}>{children}</ConsentContext>;
}

export function useConsent() {
  const ctx = use(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used within ConsentProvider");
  return ctx;
}
