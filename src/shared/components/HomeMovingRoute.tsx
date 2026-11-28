import { cn } from "@/shared/lib/utils";

export function HomeMovingRoute({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="رسم متحرك لشاحنة تنتقل بين منزلين"
      className={cn("home-moving-route", className)}
    >
      <svg viewBox="0 0 300 112" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M40 77C81 43 112 89 151 62c35-24 64-12 104 8"
          stroke="var(--border)"
          strokeWidth="2"
          strokeDasharray="4 7"
          strokeLinecap="round"
        />
        <path
          className="home-route-glide"
          d="M40 77C81 43 112 89 151 62c35-24 64-12 104 8"
          stroke="var(--chart-3)"
          strokeWidth="2"
          strokeDasharray="2 12"
          strokeLinecap="round"
        />

        <g transform="translate(13 34)">
          <circle cx="25" cy="12" r="25" fill="var(--chart-3)" fillOpacity=".08" />
          <path d="M7 25 25 9l18 16v26H7V25Z" fill="var(--secondary)" />
          <path d="M3 25 25 6l22 19M17 51V34h15v17" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" />
        </g>

        <g transform="translate(238 34)">
          <circle cx="25" cy="12" r="25" fill="var(--chart-2)" fillOpacity=".08" />
          <path d="M7 25 25 9l18 16v26H7V25Z" fill="var(--secondary)" />
          <path d="M3 25 25 6l22 19M17 51V34h15v17" stroke="var(--chart-2)" strokeWidth="3" strokeLinejoin="round" />
        </g>

        <g transform="translate(61 43)">
          <g className="home-route-van">
            <rect x="2" y="14" width="25" height="19" rx="3" fill="var(--primary)" />
            <path d="M27 20h10l8 8v5H27V20Z" fill="var(--chart-3)" />
            <path d="M31 22v6h10" stroke="var(--background)" strokeWidth="2" strokeLinejoin="round" />
            <rect x="7" y="7" width="12" height="9" rx="1.5" fill="var(--chart-4)" />
            <path d="M13 7v9" stroke="var(--background)" strokeWidth="1.5" />
            <circle cx="12" cy="34" r="4" fill="var(--foreground)" />
            <circle cx="36" cy="34" r="4" fill="var(--foreground)" />
            <circle cx="12" cy="34" r="1.5" fill="var(--background)" />
            <circle cx="36" cy="34" r="1.5" fill="var(--background)" />
          </g>
        </g>

        <g transform="translate(144 25)">
          <g className="home-route-box">
            <path d="m0 7 9-5 9 5v11l-9 5-9-5V7Z" fill="var(--chart-2)" />
            <path d="m9 12 9-5v11l-9 5V12Z" fill="var(--chart-4)" />
            <path d="m0 7 9 5 9-5-9-5-9 5Z" fill="var(--background)" />
          </g>
        </g>
      </svg>
    </div>
  );
}
