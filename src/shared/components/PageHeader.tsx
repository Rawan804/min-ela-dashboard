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
    <div className={"flex flex-wrap items-end justify-between gap-3" + (flush ? "" : " px-4 lg:px-6")}>
      <div className="space-y-1">
        <h1 className="text-xl leading-tight md:text-2xl">{title}</h1>
        {description && (
          <p className="max-w-prose text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
