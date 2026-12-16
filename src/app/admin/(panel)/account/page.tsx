import { requireStaff } from "@/lib/auth/session";
import { AdminPage, Card } from "@/components/admin/ui";
import { NewPasswordForm } from "@/components/admin/auth-forms";

export default async function AccountPage() {
  const user = await requireStaff();
  return (
    <AdminPage title="Il mio account" description={`${user.email} · ${user.role === "owner" ? "Titolare" : "Editor"}`}>
      <Card title="Cambia password" className="max-w-lg">
        <NewPasswordForm />
      </Card>
    </AdminPage>
  );
}
