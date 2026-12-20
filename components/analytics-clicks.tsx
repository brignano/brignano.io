"use client";

import { useEffect } from "react";
import { event } from "@/lib/gtag";
import { socialLinks } from "@/lib/constants";

// One listener for the clicks that mean a visit led somewhere, so every link
// of a kind sends the same event name wherever it sits (hero, footer, a case
// study, a chat reply) and new links are covered without wiring. Each name is
// meant to be marked as a key event in GA4 Admin (brignano.io#443):
//   contact_click   { method: "email" }   any mailto: link
//   resume_download                       the resume PDF
//   social_click    { network }           a profile in socialLinks
// Chat contacts (method "chat") are sent by the chat widget, and project links
// by the project lists, which know the project. Other outbound links are left
// to GA4's enhanced measurement.

const PROFILES = socialLinks
  .filter((l) => l.href.startsWith("http"))
  .map((l) => ({ network: l.name.toLowerCase(), key: profileKey(l.href) }));

// Host without "www." plus path without a trailing slash, lowercased, so
// github.com/brignano and https://www.github.com/brignano/ match.
function profileKey(href: string) {
  const url = new URL(href);
  const host = url.hostname.replace(/^www\./, "");
  return `${host}${url.pathname.replace(/\/+$/, "")}`.toLowerCase();
}

function linkLocation(el: Element) {
  if (el.closest("#chat-panel")) return "chat";
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  return "page";
}

function onClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement)) return;
  const link_location = linkLocation(a);

  if (a.protocol === "mailto:") {
    event("contact_click", { method: "email", link_location });
    return;
  }
  if (a.origin === window.location.origin) {
    if (a.pathname === "/resume.pdf") event("resume_download", { link_location });
    return;
  }
  if (a.protocol !== "https:" && a.protocol !== "http:") return;
  const key = profileKey(a.href);
  const profile = PROFILES.find((p) => p.key === key);
  if (profile) event("social_click", { network: profile.network, link_location });
}

export default function AnalyticsClicks() {
  useEffect(() => {
    // Capture phase, so a handler that stops propagation can't hide a click.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
