/**
 * A heading's text with the blinking caret after it (design ADR-0024). The
 * caret is an inline-block, and browsers may always wrap before one, so on a
 * phone it could drop onto a line of its own. The last word and the caret
 * share one no-wrap span, so they always wrap together. Used on the home
 * headline only: one cursor per site, not one per page (#438).
 */
export default function CaretText({ children }: { children: string }) {
  const text = children.trim();
  const i = text.lastIndexOf(" ");
  return (
    <>
      {i >= 0 ? text.slice(0, i + 1) : ""}
      <span className="caret cursor-blink whitespace-nowrap">{text.slice(i + 1)}</span>
    </>
  );
}
