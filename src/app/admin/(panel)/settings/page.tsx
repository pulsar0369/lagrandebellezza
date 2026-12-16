import { getAdminSettings } from "@/lib/admin/data";
import { requireStaff } from "@/lib/auth/session";
import { AdminPage } from "@/components/admin/ui";
import { BusinessSettingsForm, ContentSettingsForm } from "@/components/admin/settings-forms";

export default async function SettingsPage() {
  const [user, settings] = await Promise.all([requireStaff(), getAdminSettings()]);
  const s = (settings ?? {}) as Record<string, unknown>;
  return (
    <AdminPage title="Impostazioni sito" description="Dati dell'attività, contenuti della homepage e SEO.">
      <nav aria-label="Sezioni" className="mb-8 flex gap-4 text-sm">
        <a href="#business" className="text-mocha underline underline-offset-4">
          Dati attività
        </a>
        <a href="#content" className="text-mocha underline underline-offset-4">
          Contenuti e SEO
        </a>
      </nav>
      <h2 className="mb-4 font-display text-3xl text-espresso">Dati attività</h2>
      <BusinessSettingsForm settings={s} canEdit={user.role === "owner"} />
      <h2 className="mb-4 mt-16 font-display text-3xl text-espresso">Contenuti e SEO</h2>
      <ContentSettingsForm settings={s} />
    </AdminPage>
  );
}
