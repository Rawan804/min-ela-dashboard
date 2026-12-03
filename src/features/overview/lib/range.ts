/** Date helpers for the dashboard range selector. Day boundaries use the browser's local timezone. */

export const RANGE_OPTIONS = [
  { days: 7, bucketDays: 1, label: "7 أيام" },
  { days: 30, bucketDays: 5, label: "30 يوماً" },
  { days: 90, bucketDays: 10, label: "90 يوماً" },
] as const;

export type RangeDays = (typeof RANGE_OPTIONS)[number]["days"];

const pad = (value: number, width = 2) => String(value).padStart(width, "0");

/** ISO 8601 *with offset* (spec §9.1), e.g. 2026-12-01T00:00:00.000+02:00. */
export function toOffsetIso(date: Date): string {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}

/** Local calendar day key (YYYY-MM-DD), used so cached queries roll over at midnight but not on every render. */
export const dayKey = (date: Date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const startOfDay = (date: Date, offsetDays = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays, 0, 0, 0, 0);

export type RangeBuckets = { from: Date; to: Date; buckets: Array<{ start: Date; end: Date }> };

/** The last `days` calendar days including today, split into equal buckets of `bucketDays` days. */
export function buildRange(days: RangeDays, now: Date = new Date()): RangeBuckets {
  const option = RANGE_OPTIONS.find((o) => o.days === days) ?? RANGE_OPTIONS[1];
  const from = startOfDay(now, -(option.days - 1));
  const to = new Date(startOfDay(now, 1).getTime() - 1); // 23:59:59.999 today
  const buckets: RangeBuckets["buckets"] = [];
  for (let offset = 0; offset < option.days; offset += option.bucketDays) {
    const start = startOfDay(from, offset);
    const end = new Date(startOfDay(from, offset + option.bucketDays).getTime() - 1);
    buckets.push({ start, end });
  }
  return { from, to, buckets };
}
