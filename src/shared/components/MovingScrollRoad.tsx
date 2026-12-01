
import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";

export default function MovingScrollRoad() {
  const [progress, setProgress] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(() => {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;

        const value =
          scrollable > 0 ? window.scrollY / scrollable : 0;

        setIsScrollable(scrollable > 0);
        setProgress(Math.min(1, Math.max(0, value)));
        ticking = false;
      });
    };

    updateScroll();

    window.addEventListener("scroll", updateScroll, {
      passive: true,
    });

    window.addEventListener("resize", updateScroll);

    const resizeObserver = new ResizeObserver(updateScroll);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      resizeObserver.disconnect();
    };
  }, []);

  const scrollToPosition = (clientY: number, track: HTMLDivElement) => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const { top, height } = track.getBoundingClientRect();
    const nextProgress = Math.min(1, Math.max(0, (clientY - top) / height));
    document.documentElement.scrollTop = nextProgress * scrollable;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    scrollToPosition(event.clientY, event.currentTarget);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (isDragging) scrollToPosition(event.clientY, event.currentTarget);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    let nextPosition = window.scrollY;

    switch (event.key) {
      case "ArrowUp":
        nextPosition -= 48;
        break;
      case "ArrowDown":
        nextPosition += 48;
        break;
      case "PageUp":
        nextPosition -= window.innerHeight * 0.9;
        break;
      case "PageDown":
        nextPosition += window.innerHeight * 0.9;
        break;
      case "Home":
        nextPosition = 0;
        break;
      case "End":
        nextPosition = scrollable;
        break;
      default:
        return;
    }

    event.preventDefault();
    window.scrollTo({ top: nextPosition, behavior: "auto" });
  };

  if (!isScrollable) return null;

  return (
    <div
      className={`moving-scroll-road${isDragging ? " is-dragging" : ""}`}
      role="scrollbar"
      aria-label="شريط تمرير الصفحة"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuetext={`${Math.round(progress * 100)}%`}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <div className="road-track">
        <div className="road-center-line" />
      </div>

      <div
        className="road-truck"
        style={{
          top: `${progress * 100}%`,
        }}
      >
        <svg
          viewBox="0 0 90 65"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="5"
            y="9"
            width="48"
            height="37"
            rx="5"
            fill="#E94F37"
          />

          <path
            d="M17 9V46 M29 9V46 M41 9V46"
            stroke="#F5EBDD"
            strokeWidth="1.5"
            opacity=".5"
          />

          <path
            d="M53 22H66L82 36V46H53V22Z"
            fill="#182D40"
          />

          <path
            d="M63 26H67L77 36H63V26Z"
            fill="#76C9D5"
          />

          <circle cx="22" cy="47" r="8" fill="#182D40" />
          <circle cx="22" cy="47" r="3" fill="#F5EBDD" />

          <circle cx="67" cy="47" r="8" fill="#182D40" />
          <circle cx="67" cy="47" r="3" fill="#F5EBDD" />

          <rect x="79" y="38" width="4" height="5" rx="1" fill="#D6B98C" />
        </svg>
      </div>
    </div>
  );
}
