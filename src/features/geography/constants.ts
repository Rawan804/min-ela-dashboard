/** List size of the tables (the server default is 20, the maximum 100). */
export const PAGE_SIZE = 20;
/** Used for reference lists (selects, name lookup) where every row is needed. */
export const ALL_LIMIT = 100;

export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MAX_LENGTH = 100;
export const NAME_MAX_LENGTH = 100;
export const GOOGLE_PLACE_ID_MAX_LENGTH = 255;

/** Google place ids are URL-safe strings, e.g. ChIJN1t_tDeuEmsRUsoyG83frY4. */
export const GOOGLE_PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,255}$/;

/**
 * Permission code to restore when the geography page guard is re-enabled.
 */
export const GEOGRAPHY_PERMISSION = "geography.manage" as const;

export type GeographyTab = "governorates" | "zones" | "areas";

export const GEOGRAPHY_TABS: { value: GeographyTab; label: string }[] = [
  { value: "governorates", label: "المحافظات" },
  { value: "zones", label: "مناطق التوصيل" },
  { value: "areas", label: "الأحياء" },
];

export const isGeographyTab = (value: string | null): value is GeographyTab =>
  value !== null && GEOGRAPHY_TABS.some((tab) => tab.value === value);

export const COVERED_HELP =
  "حالة التغطية تُحسب في الخادم ولا يمكن تعديلها من هنا. غيّر منطقة التوصيل أو حالة المحافظة وستتحدّث تلقائياً.";
