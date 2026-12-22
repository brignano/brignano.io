"use client";

import { useEffect } from "react";

// A button opened with a click gets focus back when its sheet, menu or panel
// closes. If Esc closed it, the browser counts that as keyboard use and draws
// the focus ring, which looks like a stuck highlight to someone on a mouse.
// This marks that one button until the next key press or until focus moves,
// and globals.css leaves the ring off while it is marked. Opening with the
// keyboard, and tabbing, always show the ring.

const ATTR = "data-quiet-focus";
const OVERLAY = 'dialog, [role="dialog"], [popover]';

export default function QuietFocus() {
  useEffect(() => {
    // The button outside any overlay that was last pressed with a pointer.
    let opener: Element | null = null;
    let escaped = false;

    const clear = () => {
      document.querySelector(`[${ATTR}]`)?.removeAttribute(ATTR);
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest(OVERLAY)) return;
      // A click made by Enter or Space has detail 0.
      opener = e.detail > 0 ? target.closest("button") : null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      escaped = e.key === "Escape";
      if (escaped) return;
      clear();
      // Tabbing, or a key pressed on the page itself, means the keyboard is in
      // use: forget the click. Typing inside a panel (the chat) doesn't count.
      if (e.key === "Tab" || !(e.target as Element).closest(OVERLAY)) opener = null;
    };
    const onPointerDown = () => {
      escaped = false;
    };
    const onFocusIn = (e: FocusEvent) => {
      if (escaped && opener && e.target === opener) opener.setAttribute(ATTR, "");
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", clear, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", clear, true);
      clear();
    };
  }, []);

  return null;
}
