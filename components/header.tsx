"use client";

import { useState, useEffect, useRef } from "react";
import Logo from "@/components/logo";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import SnowToggle from "@/components/snow-toggle";
import ThemeMenu from "@/components/theme-menu";
import { PAGES } from "@/lib/pages";

// Nav is inline from `sm` up. Below that, five words plus the monogram and the
// theme toggle measured 371px even at gap-x-2.5: the page scrolled sideways on
// a 360px Android and the toggle sat flush against a 375px iPhone's edge. So
// phones get a menu button that drops the links into the header itself, not a
// slide-in drawer with an overlay. "Home" is not a link here: the monogram is.
// Notes (case studies and posts, once /work and /blog) sits last, after the
// professional pages. The list and its order live in lib/pages.ts, shared with
// the "Next" card at the foot of each page.

// Don't start hiding until the header has scrolled its own height away, and
// ignore deltas smaller than this so momentum jitter and iOS rubber-band
// overscroll don't flap the header open and shut.
const HIDE_AFTER_PX = 80;
const MIN_DELTA_PX = 6;

export default function Header() {
  const [hidden, setHidden] = useState(false);
  // The path the menu was opened on. Navigating changes the path, which closes
  // the menu without an effect to reset it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const headerEl = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const pathname = usePathname();
  const currentPage = (() => {
    if (!pathname || pathname === "/") return "home";
    const seg = pathname.split("/")[1];
    return seg || "home";
  })();
  const menuOpen = menuOpenOn !== null && menuOpenOn === pathname;
  const closeMenu = () => setMenuOpenOn(null);

  // Hide on scroll down, reveal on scroll up: the content gets the full screen
  // while reading, and nav is one flick away instead of a scroll to the top.
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollY.current;
        if (Math.abs(delta) > MIN_DELTA_PX) {
          setHidden(delta > 0 && y > HIDE_AFTER_PX);
          lastScrollY.current = y;
        }
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tell sticky bars on a page how much of the top the header covers, so they
  // slide up with it when it hides and sit just below it when it shows.
  useEffect(() => {
    // `data-reading` lets globals.css tuck the floating chat and back-to-top
    // buttons away on phones while the header is away, so they don't sit on
    // the text being read (#420). They come back with the header.
    const root = document.documentElement;
    const reading = hidden && !menuOpen;
    const apply = () =>
      root.style.setProperty(
        "--site-header-h",
        reading ? "0px" : `${headerEl.current?.offsetHeight ?? 0}px`
      );
    apply();
    root.toggleAttribute("data-reading", reading);
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--site-header-h");
      root.removeAttribute("data-reading");
    };
  }, [hidden, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenOn(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const links = (variant: "inline" | "menu") =>
    PAGES.map(({ path, label }) => {
      const page = path.slice(1);
      const isActive = currentPage === page;
      // On a page under this one (a case study under /notes) the item still
      // shows as current, but stays a link: it's the way back to the list.
      const isExact = pathname === path;
      // In the menu each link is a full-width row, a 44px tap target.
      const shape =
        variant === "menu"
          ? "block py-3 text-base border-l-2 pl-3"
          : "text-sm sm:text-base border-b-2 pb-1";
      return (
        <li key={page}>
          {isActive && isExact ? (
            <span
              className={`${shape} text-ink font-medium cursor-default border-interactive-ink`}
              aria-current="page"
              onClick={closeMenu}
            >
              {label}
            </span>
          ) : (
            <Link
              href={path}
              onClick={closeMenu}
              aria-current={isActive ? "true" : undefined}
              className={`${shape} cursor-pointer transition-colors ${
                isActive
                  ? "text-ink font-medium border-interactive-ink"
                  : "text-ink-soft hover:text-ink border-transparent"
              }`}
            >
              {label}
            </Link>
          )}
        </li>
      );
    });

  return (
    <header
      ref={headerEl}
      className={`sticky top-0 z-30 text-sm py-2.5 sm:py-6 md:px-16 px-6 border-b border-line bg-bg/80 backdrop-blur-md transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:translate-y-0 ${hidden && !menuOpen ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div
        className="max-w-6xl mx-auto flex items-center justify-between gap-x-4 relative"
      >
        <Link href="/" className="cursor-pointer shrink-0">
          <Logo className="h-7 w-auto" />
        </Link>
        {/* Centered on large screens via absolute positioning; between `sm`
            and `lg` it sits in the flex row between the logo and the toggles. */}
        <nav
          aria-label="Main"
          className="hidden sm:block lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:transform"
        >
          <ul className="flex items-center gap-x-8">{links("inline")}</ul>
        </nav>
        <div className="flex items-center gap-x-2 shrink-0">
          <SnowToggle />
          <ThemeMenu />
          <button
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
            className="btn btn-icon sm:hidden rounded-full bg-card text-ink-soft hover:bg-surface-hover hover:text-interactive-ink"
          >
            {menuOpen ? (
              <XMarkIcon className="size-5" />
            ) : (
              <Bars3Icon className="size-5" />
            )}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="sm:hidden max-w-6xl mx-auto pt-4"
        >
          <ul className="flex flex-col">{links("menu")}</ul>
        </nav>
      )}
    </header>
  );
}
