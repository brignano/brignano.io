"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { event } from "@/lib/gtag";

/** A home page button that counts its taps, so the page itself can stay on the server. */
export default function CtaLink({
  cta,
  location,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string; cta: string; location: string }) {
  const onClick = () =>
    event("cta_clicked", { cta, location, transport_type: "beacon" });
  // An email address isn't a page, so it stays a plain link.
  return props.href.startsWith("mailto:") ? (
    <a {...props} onClick={onClick} />
  ) : (
    <Link {...props} onClick={onClick} />
  );
}
