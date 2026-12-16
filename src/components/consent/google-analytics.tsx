"use client";

import Script from "next/script";
import { useConsent } from "./consent-provider";

/**
 * Loads GA4 ONLY after explicit analytics consent. Nothing is requested from
 * Google before that. IP anonymisation is implicit in GA4; ads signals off.
 */
export function GoogleAnalytics({ measurementId }: { measurementId: string | undefined }) {
  const { consent } = useConsent();
  if (!measurementId || !consent?.analytics) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('js',new Date());gtag('config',${JSON.stringify(measurementId)},{allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  );
}
