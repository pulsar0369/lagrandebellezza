import { Suspense } from "react";
import { AuthCard } from "@/components/admin/auth-card";
import { NewPasswordForm } from "@/components/admin/auth-forms";
import { requireStaff } from "@/lib/auth/session";

async function Gate() {
  await requireStaff();
  return <NewPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Imposta la password" description="Scegli una password sicura per il tuo account.">
      <Suspense>
        <Gate />
      </Suspense>
    </AuthCard>
  );
}
