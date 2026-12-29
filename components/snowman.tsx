/**
 * Winter's snowman, beside the home page's buttons (ADR-0022). Tap him and he
 * throws a snowball at something on the page (lib/snow.ts). CSS shows him only
 * while it snows (`.snowman` in globals.css), from before the first paint.
 */
export default function Snowman() {
  return (
    <button type="button" className="snowman" aria-label="Throw a snowball" data-print-hide>
      <svg viewBox="0 0 74 92" aria-hidden="true">
      <path className="sm-arm" d="M53,56L68,45M63,48.5l6,1M62,49l1,-6"/>
      <ellipse className="sm-snow" cx="37" cy="70" rx="24" ry="21"/>
      <path className="sm-shade" d="M59,62C64,82 46,94 24,88C44,87 57,78 59,62Z"/>
      <circle className="sm-ink" cx="35" cy="62" r="1.9"/>
      <circle className="sm-ink" cx="35" cy="70" r="1.9"/>
      <circle className="sm-ink" cx="35.5" cy="78" r="1.9"/>
      <g className="sm-throw">
      <path className="sm-arm" d="M22,58L9,44M13,48l-6,0M12,47l1,-7"/>
      <circle className="sm-snow" cx="8" cy="38" r="6"/></g>
      <g className="sm-top">
      <circle className="sm-snow" cx="37" cy="35" r="16.5"/>
      <path className="sm-shade" d="M52,28C57,42 44,53 30,50C43,48 51,40 52,28Z"/>
      <circle className="sm-ink" cx="29" cy="32" r="2"/>
      <circle className="sm-ink" cx="40" cy="32" r="2"/>
      <path className="sm-nose" d="M33,36L18,40L33.5,41Z"/>
      <path className="sm-smile" d="M29,44Q35,48.5 42,43.5"/>
      <path className="sm-hat" d="M20,21.5Q37,16 54,21.5L53.5,24.5Q37,19 20.5,24.5ZM26,19.5L25,4.5Q37,1 49,4.5L48,19.5Q37,17 26,19.5Z"/>
      <path className="sm-band" d="M25.700,15.5Q37,12.5 48.300,15.5L48.100,18.800Q37,16 25.900,18.800Z"/></g></svg>
    </button>
  );
}
