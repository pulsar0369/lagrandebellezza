import { ConsentProvider } from "@/components/consent/consent-provider";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { GoogleAnalytics } from "@/components/consent/google-analytics";
import { MotionProvider } from "@/components/ui/motion-provider";
import { publicEnv } from "@/lib/env";

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConsentProvider>
      <MotionProvider>{children}</MotionProvider>
      <CookieBanner analyticsAvailable={Boolean(publicEnv.gaMeasurementId)} />
      <GoogleAnalytics measurementId={publicEnv.gaMeasurementId} />
    </ConsentProvider>
  );
}
