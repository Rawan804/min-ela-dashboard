import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
  flush,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** بدون padding أفقي (لما الصفحة تلفّ نفسها بـ px) */
  flush?: boolean;
}) {
  return (
    <div
      className={
        "flex min-w-0 flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-end sm:justify-between" +
        (flush ? "" : " px-4 lg:px-6")
      }
    >
      <div className="min-w-0 space-y-1">
        <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
      )}
    </div>
  );
}
