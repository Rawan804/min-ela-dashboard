import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

const HIDDEN_ATTR = "data-hide-scrollbar";
const CSS = `[${HIDDEN_ATTR}]{scrollbar-width:none}[${HIDDEN_ATTR}]::-webkit-scrollbar{display:none}`;

function findScroller(node: HTMLElement): HTMLElement {
  for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
  }
  return document.documentElement;
}

type Box = { left: number; width: number; bottom: number };

/**
 * Put it as the LAST child of scrollable content. It hides the scrollbar of the nearest
 * scrolling ancestor (the page or a dialog) and shows a blurred fade with an arrow while
 * there is more content below. Wheel, touch and keyboard scrolling keep working.
 */
export function ScrollFade() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const scrollerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!anchor.current) return;
    const scroller = findScroller(anchor.current);
    const isPage = scroller === document.documentElement;
    scrollerRef.current = scroller;
    scroller.setAttribute(HIDDEN_ATTR, "");

    let frame = 0;
    const measure = () => {
      const more = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 40;
      const rect = isPage
        ? // Page scroll: cover the content column only, not the sidebar.
          anchor.current!.parentElement!.getBoundingClientRect()
        : scroller.getBoundingClientRect();
      const bottom = isPage ? 0 : window.innerHeight - rect.bottom;
      const next = more ? { left: rect.left, width: rect.width, bottom } : null;
      setBox((prev) =>
        prev?.left === next?.left && prev?.width === next?.width && prev?.bottom === next?.bottom
          ? prev
          : next,
      );
      // Cheap per-frame check: follows data loading, resizing and dialog animations.
      frame = requestAnimationFrame(measure);
    };
    measure();

    return () => {
      cancelAnimationFrame(frame);
      scroller.removeAttribute(HIDDEN_ATTR);
    };
  }, []);

  const scrollDown = () => {
    const el = scrollerRef.current;
    el?.scrollBy({ top: el.clientHeight * 0.7, behavior: "smooth" });
  };

  const style: CSSProperties | undefined = box ?? undefined;
  const inDialog = scrollerRef.current !== document.documentElement;

  return (
    <>
      <style>{CSS}</style>
      <span ref={anchor} aria-hidden="true" />
      {box &&
        createPortal(
          // The page fade stays UNDER dialog overlays (z-40); a dialog fade sits above its dialog.
          <div
            style={style}
            data-scroll-fade={inDialog ? "dialog" : "page"}
            className={`pointer-events-none fixed flex h-20 items-end justify-center pb-3 ${inDialog ? "z-[60]" : "z-40"}`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_40%,transparent)]" />
            {inDialog ? (
              // Not clickable: a click outside a modal's content would close it.
              <ChevronDown aria-hidden="true" className="relative size-5 text-muted-foreground motion-safe:animate-bounce" />
            ) : (
              <button
                type="button"
                tabIndex={-1}
                aria-label="مرّر للأسفل"
                onClick={scrollDown}
                className="pointer-events-auto relative grid size-8 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-md motion-safe:animate-bounce"
              >
                <ChevronDown className="size-4" />
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
