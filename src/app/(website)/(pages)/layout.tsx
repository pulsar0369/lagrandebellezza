import { SiteChrome } from "@/components/layout/site-chrome";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
