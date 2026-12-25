import { XMarkIcon } from "@heroicons/react/24/outline";
import IconTip, { opensTip } from "@/components/icon-tip";

/** Hides today's holiday until the next one (lib/use-holiday.ts). */
export default function HolidayClose({
  label,
  onClose,
  className = "",
}: {
  label: string;
  onClose: () => void;
  className?: string;
}) {
  return (
    <IconTip id="hide-holiday-tip" label="Hide for this holiday" fallback="left" className={className}>
      <button
        type="button"
        onClick={onClose}
        aria-label={`Hide ${label}`}
        {...opensTip("hide-holiday-tip")}
        className="cursor-pointer grid place-items-center size-10 pointer-coarse:size-11 rounded-sm text-ink-soft hover:text-ink focus-visible:ring-2 focus-visible:ring-interactive-ink"
      >
        <XMarkIcon className="size-4" strokeWidth={2} aria-hidden="true" />
      </button>
    </IconTip>
  );
}
