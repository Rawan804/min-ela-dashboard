import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/shared/components/Card";
import { StatusBadge } from "@/shared/components/StatusBadge";

export type EntityStat = { label: string; value: ReactNode };

type Props = {
  code: string;
  title: string;
  description?: string;
  active: boolean;
  /** رابط صفحة التفاصيل — العنوان بيصير رابط وكل البطاقة قابلة للنقر. */
  href: string;
  /** بالضبط خانتين (تبقى البطاقات متساوية). */
  stats: [EntityStat, EntityStat];
  /** أزرار الإجراءات أسفل البطاقة. */
  actions?: ReactNode;
};

/**
 * بطاقة موحّدة للخدمات والباقات.
 * البنية ثابتة (رأس ← عنوان سطر واحد ← وصف سطرين ← خانتان ← تذييل)
 * فكل البطاقات بنفس الارتفاع مهما كان المحتوى.
 */
export function EntityCard({ code, title, description, active, href, stats, actions }: Props) {
  return (
    <Card className="group/entity relative h-full gap-0 border-0 py-0 shadow-none ring-1 ring-border transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex h-6 items-center justify-between gap-2">
          <span className="truncate font-mono text-[11px] tracking-wide text-muted-foreground" dir="ltr">
            {code}
          </span>
          <StatusBadge label={active ? "نشطة" : "غير نشطة"} tone={active ? "success" : "muted"} />
        </div>

        <h3 className="text-base leading-6 font-semibold">
          <Link
            to={href}
            title={title}
            className="line-clamp-1 rounded-sm outline-none after:absolute after:inset-0 after:content-['']"
          >
            {title}
          </Link>
        </h3>

        <p className="line-clamp-2 h-10 text-sm leading-5 text-muted-foreground">
          {description?.trim() ? description : "بدون وصف"}
        </p>

        <dl className="mt-auto grid grid-cols-2 divide-x divide-x-reverse divide-border/70 rounded-lg border border-border/70 bg-muted/30">
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 px-3 py-2">
              <dt className="truncate text-[11px] text-muted-foreground">{stat.label}</dt>
              <dd className="mt-0.5 truncate text-sm font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {actions && (
        <div className="relative z-10 flex h-12 items-center justify-between gap-2 border-t border-border/70 px-3">
          {actions}
        </div>
      )}
    </Card>
  );
}
