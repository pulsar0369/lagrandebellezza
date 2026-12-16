import { Suspense } from "react";
import { AuthCard } from "@/components/admin/auth-card";
import { LoginForm } from "@/components/admin/auth-forms";
import { isSupabaseConfigured } from "@/lib/env";
import { Notice } from "@/components/admin/ui";

async function LoginContent({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return <LoginForm next={sp.next} linkError={sp.error === "link"} />;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  return (
    <AuthCard title="Accedi" description="Accesso riservato al personale del salone.">
      {isSupabaseConfigured ? (
        <Suspense>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      ) : (
        <Notice tone="warning">Supabase non è configurato: imposta NEXT_PUBLIC_SUPABASE_URL e la chiave pubblica (vedi README).</Notice>
      )}
    </AuthCard>
  );
}
