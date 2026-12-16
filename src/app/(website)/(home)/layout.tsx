import { SiteChrome } from "@/components/layout/site-chrome";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome overlayHeader>{children}</SiteChrome>;
}
