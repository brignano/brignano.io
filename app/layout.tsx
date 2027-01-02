import { Geist, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import type { Metadata } from "next";
import ThemeSync from "@/components/theme-sync";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import KeepGoing from "@/components/keep-going";
import HolidayBand from "@/components/holiday-band";
import { holidayScript } from "@/lib/holiday-script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GA_MEASUREMENT_ID } from "@/lib/gtag";
import AnalyticsClicks from "@/components/analytics-clicks";
import { SITE_NAME, sameAsProfiles, siteMetadata } from "@/lib/constants";
import { THEME_COLORS } from "@/lib/theme";
import ScrollToTop from "@/components/scroll-to-top";
import ScrollReveal from "@/components/scroll-reveal";
import ToastProvider from "@/components/toast-provider";
import ChatWidget from "@/components/chat-widget";
import KeyboardShortcuts from "@/components/keyboard-shortcuts";
import QuietFocus from "@/components/quiet-focus";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = siteMetadata;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // No `themeColor` here on purpose. The Metadata API can only express it as a
  // `prefers-color-scheme` pair, which tracks the OS rather than the in-page
  // toggle — the mismatch a phone shows as differently-coloured browser chrome
  // and overscroll gutter at the top and bottom of the page. The tags are
  // written by hand below instead, ahead of the pre-paint script that resolves
  // them (see lib/theme.ts).
};

const SITE_URL = "https://brignano.io";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/headshot.jpeg`,
      description:
        "Principal Software Engineer building internal developer platforms, CI/CD ecosystems, DevOps intelligence, and AI-native tooling at enterprise scale.",
      knowsAbout: [
        "Platform Engineering",
        "Developer Experience",
        "CI/CD",
        "DevOps Intelligence",
        "AI-native tooling",
        "GitHub Enterprise",
        "Terraform",
        "AWS",
      ],
      sameAs: sameAsProfiles,
      jobTitle: "Principal Software Engineer",
      worksFor: { "@type": "Organization", name: "The Hartford" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

// Not NODE_ENV: Vercel sets that to "production" for previews too, and their
// visits would be counted with the real site's.
const isProduction = process.env.VERCEL_ENV === "production";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${plexMono.variable} tier-marketing`}
    >
      <head>
        {/*
          Browser chrome behind the page — the iOS Safari toolbars and the
          rubber-band overscroll gutter you expose by scrolling to the bottom.
          These two are the no-JS / never-toggled default; the script below
          rewrites them to the *resolved* theme so a visitor who toggled against
          their OS doesn't get the other theme's colour in the gutter. Declared
          here rather than via `viewport.themeColor` so they are guaranteed to
          exist in the DOM by the time that script runs.
        */}
        <meta
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content={THEME_COLORS.light}
          suppressHydrationWarning
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content={THEME_COLORS.dark}
          suppressHydrationWarning
        />
        {/* Set theme before first paint to avoid a flash of the wrong theme.
            Mirrors lib/theme.ts `applyTheme` — inline because it must run
            before hydration, so it cannot import. Keep the two in sync. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.theme;var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.setAttribute("data-theme",d?"dark":"light");var c=d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)};var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].removeAttribute("media");m[i].setAttribute("content",c);}}catch(e){}})();`,
          }}
        />
        {/* The snow and today's holiday, before first paint: tints the logo cursor and holds
            the home page's band space so nothing jumps (lib/holiday-script.ts,
            ADR-0022). */}
        <script dangerouslySetInnerHTML={{ __html: holidayScript() }} />
        {/* Resource hints for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        {/*
          Open Graph / Twitter tags (incl. the PNG social card for iMessage,
          Slack, etc.) are emitted by Next's Metadata API from `siteMetadata`
          plus the app/opengraph-image.tsx + app/twitter-image.tsx conventions,
          all resolved to absolute URLs via `metadataBase`. No manual <meta>
          tags here — duplicating them shipped a second, relative og:image.
        */}
      </head>
      {/* Heavy h1-h3 site-wide: the cursor look (design ADR-0024). */}
      <body
        data-headings="heavy"
        className={`font-sans antialiased bg-bg text-ink-soft transition-colors`}
      >
        {/* Restores the theme class React drops while hydrating <html>. */}
        <ThemeSync />
        {/* Person + WebSite structured data, as a plain <script> so it is in
            the server-rendered HTML crawlers read first (next/script with
            afterInteractive injected it only after hydration). WebSite.name
            is what Google uses for the site name in results. See
            brignano.io#429 and https://nextjs.org/docs/app/guides/json-ld */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {/* Google Analytics (only in production) */}
        {isProduction && GA_MEASUREMENT_ID && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <Script
              id="gtag-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              // Set by /api/visits?count=off: nothing is sent from this browser.
              if (/(^|; )visits=off/.test(document.cookie)) window['ga-disable-${GA_MEASUREMENT_ID}'] = true;
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
              }}
            />
          </>
        )}
        <AnalyticsClicks />
        <ToastProvider>
          <Header />
          <HolidayBand />
          <ScrollReveal />
          {children}
          <KeepGoing />
          <Footer />
        </ToastProvider>
        <ScrollToTop />
        <ChatWidget />
        <KeyboardShortcuts />
        <QuietFocus />
        <SpeedInsights />
      </body>
    </html>
  );
}