// Read on the server only (app/layout.tsx). Not NEXT_PUBLIC_, so client
// bundles see it as undefined — keep client code on `event()` below, which
// doesn't need the ID.
export const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID ?? "";

// Page views (including client-side navigations) are recorded by GA4's
// enhanced measurement, so there is no manual pageview helper.

// https://developers.google.com/analytics/devguides/collection/ga4/events
// The gtag snippet loads `afterInteractive`, so an event sent while a page
// mounts (resume_view on a direct landing on /resume) can run before
// window.gtag exists. Retry for a few seconds instead of dropping it; where GA
// isn't loaded at all (dev, previews) the retries just stop.
const RETRY_MS = 250;
const RETRIES = 20;

export const event = (
  action: string,
  params?: Record<string, unknown>,
  retries = RETRIES,
) => {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "undefined") {
    window.gtag("event", action, params);
  } else if (retries > 0) {
    setTimeout(() => event(action, params, retries - 1), RETRY_MS);
  }
};
