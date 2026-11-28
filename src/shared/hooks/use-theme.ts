import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";
const KEY = "theme";

/** الافتراضي: navy (dark). غيّريه إلى "light" لو بدك المحتوى كريمي. */
export const DEFAULT_THEME: Theme = "dark";

export function initTheme() {
  const t = (localStorage.getItem(KEY) as Theme | null) ?? DEFAULT_THEME;
  document.documentElement.classList.toggle("dark", t === "dark");
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => ((localStorage.getItem(KEY) as Theme | null) ?? DEFAULT_THEME)
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(KEY, theme);
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, toggle };
}
