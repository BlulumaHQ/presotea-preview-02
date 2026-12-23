import type { CSSProperties } from "react";
import { INK, LEAF, LEAVES_BOX, LOGO_VIEWBOX, STAY, WORD, ZH } from "@/lib/logo-paths";

const LEAVES_SRC = "/images/logo-leaves.png";

/**
 * The client's logo: letters traced 1:1 from their PNG, leaves = their own watercolour artwork.
 * Animation (header): the leaves sprout, "Presotea" is written left to right, the tag line settles.
 */
export function Logo({ light = false, animate = true, className = "" }: { light?: boolean; animate?: boolean; className?: string }) {
  const ink = light ? "#F2EDE0" : INK;
  const b = LEAVES_BOX;
  return (
    <svg viewBox={LOGO_VIEWBOX} className={`logo block h-auto overflow-visible ${animate ? "lg-in" : ""} ${className}`} role="img" aria-label="Presotea 鮮茶道, Stay fresh">
      <image href={LEAVES_SRC} x={b.x} y={b.y} width={b.w} height={b.h} className="lg-leaves" preserveAspectRatio="none" />
      <path d={WORD} fill={ink} fillRule="evenodd" className="lg-word" />
      <g className="lg-tag" fill={ink}>
        <path d={STAY} fillRule="evenodd" />
        <path d={ZH} fillRule="evenodd" />
      </g>
    </svg>
  );
}

/** The two leaves on their own (the mark). */
export function Leaves({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <img src={LEAVES_SRC} alt="" aria-hidden="true" draggable={false} className={className} style={style} />;
}

/** Single-colour leaf silhouette (bullets, giant mark). */
export function LeafShape({ color = "currentColor", className = "", style }: { color?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="117 6 79 70" className={className} style={style} aria-hidden="true">
      <path d={LEAF} fill={color} />
    </svg>
  );
}

/** 鮮茶道 from the logo, traced. */
export function Zh({ color = "currentColor", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="128 80 58 24" className={className} aria-hidden="true">
      <path d={ZH} fill={color} fillRule="evenodd" />
    </svg>
  );
}
