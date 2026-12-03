import { useMemo } from "react";
import { permissionGroupLabels, permissionScopeLabels } from "../constants";
import type { Permission, PermissionScope } from "../types";

/** permissionId -> scope. A permission that is not a key is not granted. */
export type PermissionSelection = Record<number, PermissionScope>;

type Props = {
  catalog: Permission[];
  value: PermissionSelection;
  onChange: (value: PermissionSelection) => void;
  /** WAREHOUSE scope only makes sense for roles whose staff have a warehouse. */
  allowWarehouseScope: boolean;
  disabled?: boolean;
  error?: string;
};

const SCOPES: PermissionScope[] = ["ALL", "WAREHOUSE", "ASSIGNED", "TEAM", "OWN"];

/** Groups by the part of the code before the first dot: `order.view` goes under `order`. */
function groupCatalog(items: Permission[]) {
  const groups = new Map<string, Permission[]>();
  for (const item of items) {
    const key = item.code.split(".")[0];
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .map(([key, list]) => ({
      key,
      label: permissionGroupLabels[key] ?? key,
      items: [...list].sort((a, b) => a.name.localeCompare(b.name, "ar")),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ar"));
}

export const defaultScope = (allowWarehouseScope: boolean): PermissionScope =>
  allowWarehouseScope ? "WAREHOUSE" : "ALL";

export function PermissionsPicker({
  catalog,
  value,
  onChange,
  allowWarehouseScope,
  disabled,
  error,
}: Props) {
  const groups = useMemo(() => groupCatalog(catalog), [catalog]);
  const selectedCount = Object.keys(value).length;

  const toggle = (permission: Permission, checked: boolean) => {
    const next = { ...value };
    if (checked) next[permission.id] = defaultScope(allowWarehouseScope);
    else delete next[permission.id];
    onChange(next);
  };

  const toggleGroup = (items: Permission[], checked: boolean) => {
    const next = { ...value };
    for (const item of items) {
      if (checked) next[item.id] ??= defaultScope(allowWarehouseScope);
      else delete next[item.id];
    }
    onChange(next);
  };

  const setScope = (permissionId: number, scope: PermissionScope) =>
    onChange({ ...value, [permissionId]: scope });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">الصلاحيات</p>
        <span className="text-xs text-muted-foreground tabular-nums">
          {selectedCount.toLocaleString("ar-u-nu-latn")} من{" "}
          {catalog.length.toLocaleString("ar-u-nu-latn")} محددة
        </span>
      </div>

      <div
        className={`max-h-[46svh] space-y-4 overflow-y-auto rounded-xl border p-3 ${
          error ? "border-destructive" : "border-border/70"
        }`}
      >
        {groups.map((group) => {
          const selectedInGroup = group.items.filter((item) => item.id in value).length;
          const allSelected = selectedInGroup === group.items.length;
          return (
            <section key={group.key} aria-label={group.label} className="space-y-1.5">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={allSelected}
                  ref={(node) => {
                    if (node) node.indeterminate = selectedInGroup > 0 && !allSelected;
                  }}
                  disabled={disabled}
                  onChange={(event) => toggleGroup(group.items, event.target.checked)}
                />
                {group.label}
              </label>

              <ul className="divide-y divide-border/70 rounded-lg border border-border/70">
                {group.items.map((permission) => {
                  const scope = value[permission.id];
                  const checked = scope !== undefined;
                  const scopeInvalid = checked && scope === "WAREHOUSE" && !allowWarehouseScope;
                  return (
                    <li
                      key={permission.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={checked}
                          disabled={disabled}
                          onChange={(event) => toggle(permission, event.target.checked)}
                        />
                        <span className="min-w-0">
                          <span className="block text-sm">{permission.name}</span>
                          <span
                            dir="ltr"
                            className="block truncate text-end text-xs text-muted-foreground"
                          >
                            {permission.code}
                          </span>
                        </span>
                      </label>

                      {checked && (
                        <select
                          aria-label={`نطاق صلاحية ${permission.name}`}
                          value={scope}
                          disabled={disabled}
                          aria-invalid={scopeInvalid || undefined}
                          onChange={(event) =>
                            setScope(permission.id, event.target.value as PermissionScope)
                          }
                          className="h-8 rounded-md border border-input bg-transparent px-2 text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
                        >
                          {SCOPES.filter(
                            (item) => item !== "WAREHOUSE" || allowWarehouseScope || item === scope,
                          ).map((item) => (
                            <option key={item} value={item}>
                              {permissionScopeLabels[item]}
                            </option>
                          ))}
                        </select>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
