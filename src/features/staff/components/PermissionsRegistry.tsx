import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lock, Search } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Skeleton } from "@/shared/components/Skeleton";
import { toApiError } from "@/shared/api";
import {
  REGISTRY_PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MAX_LENGTH,
  formatNumber,
  groupByModule,
} from "../constants";
import { usePermissionsRegistry } from "../hooks/useStaff";

/** The permission registry (ADM-046). Read only. */
export function PermissionsRegistry() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // The request is sent 300 ms after the last keystroke, trimmed.
  useEffect(() => {
    const next = search.trim();
    if (next === query) return;
    const timer = setTimeout(() => {
      setQuery(next);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, query]);

  const registry = usePermissionsRegistry({
    search: query || undefined,
    page,
    limit: REGISTRY_PAGE_SIZE,
  });
  const { data, isLoading, isError, isPlaceholderData, refetch } = registry;
  const groups = useMemo(
    () =>
      groupByModule(
        data?.data ?? [],
        (item) => item.code,
        (item) => item.name,
      ),
    [data],
  );
  const totalPages = Math.max(1, data?.meta.totalPages ?? 1);

  return (
    <section aria-label="سجل الصلاحيات" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            maxLength={SEARCH_MAX_LENGTH}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالاسم أو الرمز"
            aria-label="بحث في الصلاحيات"
            className="ps-9"
            autoComplete="off"
          />
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5" />
          سجل للقراءة فقط
          {data && <span className="tabular-nums">· {formatNumber(data.meta.total)} صلاحية</span>}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-10 w-full" />
          ))}
        </div>
      ) : isError ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <p className="font-semibold text-destructive">
            {registry.error ? toApiError(registry.error).message : "تعذّر تحميل الصلاحيات."}
          </p>
          <Button variant="outline" onClick={() => void refetch()}>
            إعادة المحاولة
          </Button>
        </div>
      ) : groups.length === 0 ? (
        <p className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          لا توجد صلاحيات تطابق البحث.
        </p>
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={`space-y-5 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
        >
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label} className="space-y-2">
              <h3 className="text-sm font-semibold">{group.label}</h3>
              <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 bg-card/75">
                {group.items.map((permission) => (
                  <li
                    key={permission.code}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3"
                  >
                    <span className="text-sm">{permission.name}</span>
                    <span dir="ltr" className="text-xs text-muted-foreground">
                      {permission.code}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {totalPages > 1 && (
            <nav
              aria-label="التنقل بين الصفحات"
              className="flex items-center justify-between gap-3 pt-1"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isPlaceholderData}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronRight />
                السابق
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                صفحة {formatNumber(page)} من {formatNumber(totalPages)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isPlaceholderData}
                onClick={() => setPage((current) => current + 1)}
              >
                التالي
                <ChevronLeft />
              </Button>
            </nav>
          )}
        </div>
      )}
    </section>
  );
}
