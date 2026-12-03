import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";

type FadeBox = { left: number; width: number; bottom: number };

function findScroller(start: HTMLElement): HTMLElement {
  for (let node = start.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) return node;
  }
  const scrollingElement = document.scrollingElement;
  return scrollingElement instanceof HTMLElement ? scrollingElement : document.documentElement;
}

export function PageScrollFade() {
  const anchor = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLElement | null>(null);
  const [box, setBox] = useState<FadeBox | null>(null);
  const location = useLocation();

  useEffect(() => {
    const start = anchor.current;
    if (!start) return;

    let frame = 0;
    let hiddenScroller: HTMLElement | null = null;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    const measure = () => {
      frame = 0;
      const scroller = findScroller(start);
      if (hiddenScroller !== scroller) {
        hiddenScroller?.removeAttribute("data-hide-scrollbar");
        hiddenScroller = scroller;
        hiddenScroller.setAttribute("data-hide-scrollbar", "");
      }
      scrollerRef.current = scroller;

      const root = document.scrollingElement ?? document.documentElement;
      const isDocumentScroller =
        scroller === root || scroller === document.documentElement || scroller === document.body;
      const content = start.closest<HTMLElement>('[data-slot="sidebar-inset"]');
      const bounds = isDocumentScroller
        ? content?.getBoundingClientRect()
        : scroller.getBoundingClientRect();
      const hasMore =
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 12;

      if (!bounds || !hasMore) {
        setBox(null);
      } else {
        const left = Math.max(0, bounds.left);
        const right = Math.min(window.innerWidth, bounds.right);
        const next = {
          left,
          width: Math.max(0, right - left),
          bottom: isDocumentScroller ? 0 : window.innerHeight - bounds.bottom,
        };
        setBox((previous) =>
          previous?.left === next.left &&
          previous.width === next.width &&
          previous.bottom === next.bottom
            ? previous
            : next,
        );
      }
    };

    schedule();
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(document.documentElement);
    const content = start.closest<HTMLElement>('[data-slot="sidebar-inset"]');
    if (content) observer.observe(content);
    if (start.parentElement) observer.observe(start.parentElement);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      hiddenScroller?.removeAttribute("data-hide-scrollbar");
      scrollerRef.current = null;
    };
  }, [location.key]);

  const scrollDown = () => {
    const scroller = scrollerRef.current;
    scroller?.scrollBy({ top: scroller.clientHeight * 0.7, behavior: "smooth" });
  };

  return (
    <>
      <span ref={anchor} aria-hidden="true" className="hidden" />
      {box &&
        createPortal(
          <div
            className="pointer-events-none fixed z-40 flex h-20 items-end justify-center pb-3"
            style={box}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-background to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_40%,transparent)]"
            />
            <button
              type="button"
              aria-label="مرّر للأسفل"
              onClick={scrollDown}
              className="pointer-events-auto relative grid size-8 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-md motion-safe:animate-bounce focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
