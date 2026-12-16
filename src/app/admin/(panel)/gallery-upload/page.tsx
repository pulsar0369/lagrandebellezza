import { loadOptions } from "@/lib/admin/data";
import { AdminPage } from "@/components/admin/ui";
import { BulkUpload } from "@/components/admin/bulk-upload";

export default async function GalleryUploadPage() {
  const options = await loadOptions(["service_categories"]);
  return (
    <AdminPage title="Caricamento multiplo" back={{ href: "/admin/gallery", label: "Galleria" }}>
      <BulkUpload categories={options.service_categories ?? []} />
    </AdminPage>
  );
}
