import type { CSSProperties } from "react";

type Props = {
  /** The edge of the scroll area this overlay sits on. */
  edge: "top" | "bottom";
  visible: boolean;
  /** Position and size, e.g. "absolute inset-x-0 bottom-0 h-14". */
  className: string;
  style?: CSSProperties;
  /** Background that matches the surface behind the content (page: bg-background, card: bg-card). */
  surfaceClassName?: string;
};

/**
 * A soft blur plus a fade into the surface colour. Each layer has its own mask, so the
 * blur gets stronger towards the edge. It never receives pointer events.
 */
export function FadeLayers({
  edge,
  visible,
  className,
  style,
  surfaceClassName = "bg-background",
}: Props) {
  const gradient = `linear-gradient(to ${edge === "bottom" ? "top" : "bottom"}, #000 25%, transparent)`;
  const mask: CSSProperties = { maskImage: gradient, WebkitMaskImage: gradient };
  const fade = `transition-opacity duration-200 motion-reduce:transition-none ${
    visible ? "opacity-100" : "opacity-0"
  }`;

  return (
    <div aria-hidden="true" style={style} className={`pointer-events-none ${className}`}>
      <div className={`absolute inset-0 backdrop-blur-[3px] ${fade}`} style={mask} />
      <div className={`absolute inset-0 ${surfaceClassName} ${fade}`} style={mask} />
    </div>
  );
}
