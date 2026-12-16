import { AuthCard } from "@/components/admin/auth-card";
import { ForgotPasswordForm } from "@/components/admin/auth-forms";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Recupera password" description="Ti invieremo un link per impostare una nuova password.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
