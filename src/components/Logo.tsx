import { NAME, SWORD } from "./logoMarks";

// Xcalibruh's logo: two crossed swords, the X, and the name. The wordmark goes where there's room, the swords alone in
// small square spaces, the icon on a rounded ink tile. Tones: light for white and gray, dark for ink and photos.

type Props = {
  variant?: "wordmark" | "stacked" | "icon";
  tone?: "light" | "dark";
  className?: string;
  /** The accessible name; pass "" when a label next to it already says Xcalibruh. */
  title?: string;
};

/** The front sword has a thin edge in the color behind it, so the two read apart. */
function Swords({ ink, edge }: { ink: string; edge: string }) {
  return (
    <>
      <path className={ink} transform="matrix(-1 0 0 1 24 0)" d={SWORD} />
      <path className={`${ink} ${edge}`} strokeWidth="1.1" paintOrder="stroke" d={SWORD} />
    </>
  );
}

export function Logo({ variant = "wordmark", tone = "light", className = "", title = "Xcalibruh" }: Props) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  if (variant === "icon")
    return (
      <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} {...a11y}>
        <rect width="48" height="48" rx="13" className="fill-on-signal" />
        <g transform="translate(9 9) scale(1.25)">
          <Swords ink="fill-white" edge="stroke-on-signal" />
        </g>
      </svg>
    );
  const ink = tone === "dark" ? "fill-white" : "fill-on-signal";
  const edge = tone === "dark" ? "stroke-on-signal" : "stroke-white";
  return (
    <svg viewBox={variant === "stacked" ? "0 0 24 24" : "0 0 122 24"} className={`shrink-0 ${className}`} {...a11y}>
      <Swords ink={ink} edge={edge} />
      {variant === "wordmark" ? <path className={ink} transform="translate(31 19)" d={NAME} /> : null}
    </svg>
  );
}
