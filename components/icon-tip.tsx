import type { ReactNode } from "react";

/**
 * Names an icon-only control with the design system's tooltip, instead of the
 * browser's own (`title`). The control is the child; spread `opensTip(id)`
 * onto it, and give it an `aria-label`, or `aria-labelledby={id}` when the tip
 * is its whole name.
 *
 * Browsers with `interestfor` open the tip above the control, or below when
 * there is no room. The others can't tell, so `fallback` says where it fits:
 * the header has no room above, and the holiday band clips above and below.
 */
export default function IconTip({
  id,
  label,
  fallback = "above",
  className = "",
  tipClassName = "",
  children,
}: {
  id: string;
  label: string;
  fallback?: "above" | "below" | "left";
  className?: string;
  tipClassName?: string;
  children: ReactNode;
}) {
  return (
    <span className={`tooltip-wrap ${className}`} data-tip-fallback={fallback}>
      {children}
      <span id={id} popover="hint" role="tooltip" className={`tooltip ${tipClassName}`}>
        {label}
      </span>
    </span>
  );
}

/** React has no type for `interestfor` yet, so it is spread on. */
export const opensTip = (id: string) => ({ interestfor: id });
