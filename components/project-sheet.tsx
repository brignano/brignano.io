"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowUpRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { Project } from "@/lib/constants";
import { event } from "@/lib/gtag";
import ProjectArt from "@/components/project-art";
import ProjectStatus from "@/components/project-status";

// One project's full story, in design's sheet: up from the bottom on a phone,
// in from the right on a wide screen (ADR-0010). Cards never change size.
// Opening pushes ?p=<slug>, so the back button closes it and the link can be
// sent; landing on that link opens it.

const PARAM = "p";
// Matches the motion in globals.css ("Project sheet"); close waits this long.
const OUT_MS = 220;
const OUT_REDUCED_MS = 120;

type Open = (slug: string, opener: HTMLElement) => void;
const SheetContext = createContext<Open | null>(null);

/** The Details button's handler, or null outside a ProjectSheetProvider. */
export function useProjectSheet() {
  return useContext(SheetContext);
}

function track(project: Project, link: string) {
  event("project_link_clicked", { project: project.slug, link });
}

function slugInUrl() {
  return new URLSearchParams(window.location.search).get(PARAM);
}

function urlWith(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set(PARAM, slug);
  else url.searchParams.delete(PARAM);
  return url.pathname + url.search + url.hash;
}

export default function ProjectSheetProvider({
  projects,
  children,
}: {
  projects: Project[];
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  // True when this sheet added the history entry it is showing, so closing
  // goes back one step rather than leaving a ?p= entry behind.
  const pushedRef = useRef(false);
  const closingRef = useRef(false);
  const [slug, setSlug] = useState<string | null>(null);
  const project = projects.find((p) => p.slug === slug) ?? null;

  // Show the dialog once its content has rendered.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !project || dialog.open) return;
    // Focus the sheet itself, not Close: a ring on ✕ the moment it opens reads
    // as a highlight (Safari shows it even after a tap). Screen readers still
    // land in the dialog and hear its title; Tab goes on to Close.
    dialog.setAttribute("autofocus", "");
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    dialog.querySelector(".dialog-body")?.scrollTo(0, 0);
    // Commit the off-screen start, then slide in.
    void dialog.getBoundingClientRect();
    requestAnimationFrame(() => dialog.classList.add("is-in"));
  }, [project]);

  const slideOut = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closingRef.current) return;
    closingRef.current = true;
    dialog.classList.remove("is-in");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => dialog.close(), reduced ? OUT_REDUCED_MS : OUT_MS);
  }, []);

  const open = useCallback<Open>(
    (next, opener) => {
      const p = projects.find((x) => x.slug === next);
      if (!p || dialogRef.current?.open) return;
      openerRef.current = opener;
      window.history.pushState(null, "", urlWith(next));
      pushedRef.current = true;
      setSlug(next);
      event("project_details_opened", { project: next });
    },
    [projects],
  );

  // Every way out (✕, Esc, the backdrop) comes through here. If this sheet
  // pushed the entry, going back closes it via popstate, like the back button.
  const requestClose = useCallback(() => {
    if (pushedRef.current && slugInUrl()) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", urlWith(null));
      slideOut();
    }
  }, [slideOut]);

  // Landing on /projects?p=<slug> opens that project, once the page has
  // painted (the page is prerendered, so the URL is only known here).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const initial = slugInUrl();
      if (initial && projects.some((p) => p.slug === initial)) setSlug(initial);
    });
    return () => cancelAnimationFrame(id);
  }, [projects]);

  useEffect(() => {
    const onPop = () => {
      const s = slugInUrl();
      if (dialogRef.current?.open) {
        if (s !== slug) slideOut();
      } else if (s && projects.some((p) => p.slug === s)) {
        // Forward again onto an entry this sheet made.
        pushedRef.current = true;
        setSlug(s);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // `slug` is read for the comparison above; re-subscribing is cheap.
  }, [projects, slug, slideOut]);

  // Phone: drag the sheet down to close it, like an iOS sheet. A drag starts
  // on the handle or header, or in the text once it is scrolled to the top;
  // otherwise the text scrolls as usual. Past 100px, or a quick flick, it
  // closes; short of that it springs back.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const phone = window.matchMedia("(max-width: 40rem)");
    let startY = 0;
    let startT = 0;
    let dy = 0;
    let fromTop = false;
    let dragging = false;

    const onStart = (e: TouchEvent) => {
      if (!phone.matches || !dialog.open || e.touches.length !== 1) return;
      const target = e.target as HTMLElement;
      if (target.closest("a, button")) return;
      const body = dialog.querySelector<HTMLElement>(".dialog-body");
      fromTop = !body?.contains(target) || body.scrollTop <= 0;
      startY = e.touches[0].clientY;
      startT = e.timeStamp;
      dy = 0;
      dragging = false;
    };
    const onMove = (e: TouchEvent) => {
      if (!fromTop || startT === 0) return;
      dy = e.touches[0].clientY - startY;
      if (!dragging) {
        if (dy <= 4) {
          if (dy < -4) startT = 0; // an upward move is a scroll
          return;
        }
        dragging = true;
        dialog.classList.add("is-dragging");
      }
      e.preventDefault(); // the sheet moves, not the text
      dialog.style.transform = `translateY(${Math.max(0, dy)}px)`;
    };
    const onEnd = (e: TouchEvent) => {
      const wasDragging = dragging;
      dragging = false;
      startT = startT && e.timeStamp - startT;
      if (!wasDragging) return;
      dialog.classList.remove("is-dragging");
      const flick = dy > 30 && dy / Math.max(startT, 1) > 0.5;
      startT = 0;
      if (dy > 100 || flick) {
        // Slide on down from where the finger left it.
        slideOut();
        dialog.style.transform = "";
        if (pushedRef.current && slugInUrl()) window.history.back();
        else window.history.replaceState(null, "", urlWith(null));
      } else {
        dialog.style.transform = ""; // spring back
      }
    };
    dialog.addEventListener("touchstart", onStart, { passive: true });
    dialog.addEventListener("touchmove", onMove, { passive: false });
    dialog.addEventListener("touchend", onEnd);
    dialog.addEventListener("touchcancel", onEnd);
    return () => {
      dialog.removeEventListener("touchstart", onStart);
      dialog.removeEventListener("touchmove", onMove);
      dialog.removeEventListener("touchend", onEnd);
      dialog.removeEventListener("touchcancel", onEnd);
    };
  }, [slideOut]);

  const onClose = () => {
    closingRef.current = false;
    dialogRef.current?.classList.remove("is-in", "is-dragging");
    dialogRef.current?.style.removeProperty("transform");
    // Closed some other way (a second Esc can force it): drop the ?p= step.
    if (slugInUrl()) {
      if (pushedRef.current) window.history.back();
      else window.history.replaceState(null, "", urlWith(null));
    }
    pushedRef.current = false;
    setSlug(null);
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  };

  const [primary, ...rest] = project?.links ?? [];

  return (
    <SheetContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        className="dialog sheet project-sheet"
        tabIndex={-1}
        aria-labelledby="project-sheet-title"
        data-mark={project?.mark}
        onCancel={(e) => {
          // Esc: slide out instead of vanishing.
          e.preventDefault();
          requestClose();
        }}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
      >
        {project && (
          <>
            <div className="project-sheet-grabber" aria-hidden="true" />
            <div className="dialog-header">
              <h2 className="dialog-title" id="project-sheet-title">
                {project.title}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-sm dialog-close"
                aria-label="Close"
                onClick={requestClose}
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="dialog-body text-ink-soft">
              <div className="project-sheet-stage card-stage" aria-hidden="true">
                <ProjectArt slug={project.slug} />
              </div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="eyebrow">{project.meta}</span>
                <ProjectStatus status={project.status} />
              </div>
              <p className="mb-4">{project.description}</p>
              <p className="mb-4">
                <span className="block font-mono uppercase tracking-[0.08em] text-[11px] text-slate">
                  Built with
                </span>
                <span className="text-ink">{project.tech.join(" · ")}</span>
              </p>
              {rest.length > 0 && (
                <p className="flex flex-wrap gap-x-4 gap-y-1">
                  {rest.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track(project, link.label)}
                      className="inline-flex items-center gap-1 min-h-9 pointer-coarse:min-h-11 text-interactive-ink hover:underline underline-offset-4"
                    >
                      {link.label}
                      <ArrowUpRightIcon className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </a>
                  ))}
                </p>
              )}
            </div>
            {primary && (
              <div className="dialog-footer">
                <a
                  href={primary.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track(project, primary.label)}
                  className="btn btn-primary btn-block"
                >
                  {primary.label}
                  <ArrowUpRightIcon className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                </a>
              </div>
            )}
          </>
        )}
      </dialog>
    </SheetContext.Provider>
  );
}
