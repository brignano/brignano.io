"use client";

/** Stops a moving picture for good (WCAG 2.2.2). Hidden under reduced motion,
 *  where nothing moves to begin with. */
export default function PauseButton({
  paused,
  onChange,
  className,
}: {
  paused: boolean;
  onChange: (paused: boolean) => void;
  className: string;
}) {
  return (
    <button
      type="button"
      aria-label={paused ? "Start the motion" : "Pause the motion"}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!paused);
      }}
      className={`absolute z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-sm text-slate hover:text-ink motion-reduce:hidden focus-visible:outline-2 focus-visible:outline-interactive-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d={paused ? "M8 5v14l11-7z" : "M7 5h3v14H7zM14 5h3v14h-3z"} />
      </svg>
    </button>
  );
}
