import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FadeLayers } from "./FadeLayers";
import "./scroll-fade.css";

type Props = {
  children: ReactNode;
  /** Height limit of the scroll area. */
  maxHeightClassName?: string;
  /** Background of the surface behind the content (dialog: bg-background, card: bg-card). */
  surfaceClassName?: string;
};

/**
 * A scroll area without a visible scrollbar. A blur at the bottom (and at the top once
 * scrolled) tells the user there is more content.
 */
export function ScrollFade({
  children,
  maxHeightClassName = "max-h-[56svh]",
  surfaceClassName = "bg-background",
}: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });

  const update = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    const top = element.scrollTop > 4;
    const bottom = element.scrollHeight - element.scrollTop - element.clientHeight > 4;
    setEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom },
    );
  }, []);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [update]);

  return (
    <div className="relative -mx-1">
      <div
        ref={scroller}
        onScroll={update}
        className={`staff-no-scrollbar overflow-y-auto overscroll-contain ${maxHeightClassName}`}
      >
        {/* The padding keeps focus rings from being clipped by the scroll area. */}
        <div className="px-1 py-1">{children}</div>
      </div>
      <FadeLayers
        edge="top"
        visible={edges.top}
        surfaceClassName={surfaceClassName}
        className="absolute inset-x-0 top-0 h-8"
      />
      <FadeLayers
        edge="bottom"
        visible={edges.bottom}
        surfaceClassName={surfaceClassName}
        className="absolute inset-x-0 bottom-0 h-14"
      />
    </div>
  );
}
