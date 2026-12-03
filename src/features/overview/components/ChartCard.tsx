import type { ReactNode } from "react";
import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/Card";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";

type Props = {
  title: string;
  description: string;
  isLoading: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyText?: string | null;
  /** Fixed content height so loading / empty / chart states don't shift the layout. */
  minHeight?: string;
  children: ReactNode;
};

export function ChartCard({ title, description, isLoading, error, onRetry, emptyText, minHeight = "min-h-[320px]", children }: Props) {
  return (
    <Card className="min-w-0 border-border/70 shadow-none">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className={minHeight}>
        {isLoading ? (
          <Skeleton role="status" aria-label="جارٍ التحميل" className="h-full min-h-[280px] w-full rounded-xl" />
        ) : error ? (
          <div role="alert" className="grid h-full min-h-[280px] place-items-center gap-3 text-center">
            <p className="text-sm text-destructive">{error}</p>
            {onRetry && <Button variant="outline" onClick={onRetry}>إعادة المحاولة</Button>}
          </div>
        ) : emptyText ? (
          <div className="grid h-full min-h-[280px] place-items-center gap-2 text-center text-sm text-muted-foreground">
            <BarChart3 aria-hidden="true" className="size-7" />
            {emptyText}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
