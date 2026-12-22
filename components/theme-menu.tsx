"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import IconTip, { opensTip } from "@/components/icon-tip";
import type { ComponentType, KeyboardEvent, SVGProps } from "react";
import {
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import {
  getThemeChoice,
  setThemeChoice,
  THEME_CHOICE_EVENT,
  type ThemeChoice,
} from "@/lib/theme";

type Option = {
  value: ThemeChoice;
  label: string;
  hint?: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const OPTIONS: Option[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  {
    value: "system",
    label: "System",
    hint: "Matches your device",
    Icon: ComputerDesktopIcon,
  },
];

const subscribe = (onChange: () => void) => {
  window.addEventListener(THEME_CHOICE_EVENT, onChange);
  return () => window.removeEventListener(THEME_CHOICE_EVENT, onChange);
};

/**
 * The header's theme button: Light, Dark or System (brignano.io#409).
 *
 * A design-system select menu (`.popover` + `.menu` of `menuitemradio`,
 * @brignano/design 0.18), opened with `popovertarget` so the browser gives us
 * light dismiss, Esc and the top layer. role="menu" promises arrow keys,
 * Home/End and focus moving into the menu on open, so this does all three.
 * The button's icon is the *choice*, not the resolved theme: the screen icon
 * means "following your device".
 */
export default function ThemeMenu() {
  // Server snapshot is "system": the stored choice wins on the first client
  // render after hydration, the same way the header's old toggle did.
  const choice = useSyncExternalStore(subscribe, getThemeChoice, () => "system");
  const id = useId();
  const menuId = `${id}-theme-menu`;
  const tipId = `${id}-theme-tip`;
  const button = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);

  const current = OPTIONS.find((o) => o.value === choice) ?? OPTIONS[2];

  useEffect(() => {
    const el = popover.current;
    const btn = button.current;
    if (!el || !btn) return;
    const onToggle = (e: Event) => {
      const open = (e as ToggleEvent).newState === "open";
      btn.setAttribute("aria-expanded", String(open));
      if (!open) return;
      // Without CSS anchor positioning, place it under the button by hand,
      // right-aligned so it never runs off the edge of a phone.
      if (!CSS.supports("position-area: block-end")) {
        const r = btn.getBoundingClientRect();
        const left = Math.max(8, r.right - el.offsetWidth);
        el.style.setProperty("--popover-top", `${r.bottom}px`);
        el.style.setProperty("--popover-left", `${left}px`);
      }
      el.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    };
    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);

  const pick = (value: ThemeChoice) => {
    setThemeChoice(value);
    popover.current?.hidePopover();
    button.current?.focus();
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')
    );
    const at = items.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      items[(i + items.length) % items.length]?.focus();
    };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Tab") popover.current?.hidePopover();
  };

  return (
    <>
      <IconTip id={tipId} label={`Theme: ${current.label}`} fallback="below" className="shrink-0">
        <button
          ref={button}
          type="button"
          popoverTarget={menuId}
          aria-haspopup="menu"
          aria-expanded="false"
          aria-labelledby={tipId}
          {...opensTip(tipId)}
          className="btn btn-icon shrink-0 rounded-full bg-card text-ink-soft hover:bg-surface-hover hover:text-interactive-ink"
        >
          <current.Icon className="size-5" aria-hidden="true" />
        </button>
      </IconTip>
      <div ref={popover} id={menuId} popover="auto" className="popover">
        <div
          className="menu"
          role="menu"
          aria-label="Theme"
          onKeyDown={onMenuKeyDown}
        >
          {OPTIONS.map(({ value, label, hint, Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={choice === value}
              tabIndex={-1}
              className="menu-item"
              onClick={() => pick(value)}
            >
              <span className="menu-item-text">
                {label}
                {hint && <small>{hint}</small>}
              </span>
              <Icon className="ms-auto" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
