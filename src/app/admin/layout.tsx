import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Area riservata · La Grande Bellezza" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-root">{children}</div>;
}
