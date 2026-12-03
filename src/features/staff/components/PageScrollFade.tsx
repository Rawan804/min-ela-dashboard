import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FadeLayers } from "./FadeLayers";
import "./scroll-fade.css";

const HIDE_CLASS = "staff-hide-scrollbar";

type Box = { visible: boolean; left: number; width: number; bottom: number };

const isScrollable = (element: HTMLElement) => {
  const { overflowY } = getComputedStyle(element);
  return overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
};

/** The nearest ancestor that really scrolls, or null when the window itself scrolls. */
function findScroller(start: HTMLElement): HTMLElement | null {
  let node = start.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    if (isScrollable(node) && node.scrollHeight > node.clientHeight + 1) return node;
    node = node.parentElement;
  }
  return null;
}

/**
 * Put it once at the end of a page. While the page is mounted it hides the page scrollbar
 * and shows a blur at the bottom edge whenever there is more content below.
 * Works whether the window or an inner layout element scrolls.
 */
export function PageScrollFade() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const start = anchor.current;
    if (!start) return;

    // Hide the scrollbar of every possible page scroller.
    const hidden: HTMLElement[] = [document.documentElement, document.body];
    for (let node = start.parentElement; node && node !== document.body; node = node.parentElement) {
      if (isScrollable(node)) hidden.push(node);
    }
    hidden.forEach((element) => element.classList.add(HIDE_CLASS));

    let frame = 0;
    const measure = () => {
      frame = 0;
      const scroller = findScroller(start);
      const root = document.scrollingElement ?? document.documentElement;
      const element = scroller ?? root;
      const rect = scroller?.getBoundingClientRect();
      const next: Box = {
        visible: element.scrollHeight - element.scrollTop - element.clientHeight > 8,
        left: rect ? rect.left : 0,
        width: rect ? rect.width : root.clientWidth,
        bottom: rect ? window.innerHeight - rect.bottom : 0,
      };
      setBox((previous) =>
        previous &&
        previous.visible === next.visible &&
        previous.left === next.left &&
        previous.width === next.width &&
        previous.bottom === next.bottom
          ? previous
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    // Scroll events do not bubble, so listen in the capture phase to catch inner scrollers.
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    if (start.parentElement) observer.observe(start.parentElement);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      hidden.forEach((element) => element.classList.remove(HIDE_CLASS));
    };
  }, []);

  return (
    <>
      <span ref={anchor} className="hidden" />
      {box &&
        createPortal(
          // A portal, so an ancestor with a transform cannot become its containing block.
          <FadeLayers
            edge="bottom"
            visible={box.visible}
            className="fixed z-20 h-24"
            style={{ left: box.left, width: box.width, bottom: box.bottom }}
          />,
          document.body,
        )}
    </>
  );
}
