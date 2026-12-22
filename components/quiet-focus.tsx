"use client";

import { useEffect } from "react";

// A button or link used with a mouse keeps focus afterwards, and one that
// opened a sheet, menu or panel gets it back when that closes. The browser
// hides the focus ring until the next key press, whatever the key, so pressing
// a shortcut (`j`, `t`, `g g`) lit up a button nobody was using.
// This marks the last thing clicked for as long as it has focus, and
// globals.css leaves the ring off while it is marked. Tabbing, or pressing
// Enter or Space on it, means the keyboard is in use: the ring shows as usual.

const ATTR = "data-quiet-focus";
const OVERLAY = 'dialog, [role="dialog"], [popover]';

export default function QuietFocus() {
  useEffect(() => {
    // The control outside any overlay that was last pressed with a pointer.
    let clicked: Element | null = null;

    const clear = () => {
      document.querySelector(`[${ATTR}]`)?.removeAttribute(ATTR);
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest(OVERLAY)) return;
      clear();
      // A click made by Enter or Space has detail 0.
      clicked = e.detail > 0 ? target.closest("button, a[href]") : null;
      if (clicked && clicked === document.activeElement) {
        clicked.setAttribute(ATTR, "");
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const pressed =
        (e.key === "Enter" || e.key === " ") && e.target === clicked;
      if (e.key !== "Tab" && !pressed) return;
      clear();
      clicked = null;
    };
    const onFocusIn = (e: FocusEvent) => {
      if (clicked && e.target === clicked) clicked.setAttribute(ATTR, "");
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", clear, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", clear, true);
      clear();
    };
  }, []);

  return null;
}
