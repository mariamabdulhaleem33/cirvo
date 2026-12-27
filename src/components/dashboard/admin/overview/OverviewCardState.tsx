import type { ReactNode } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useSettings } from "@/context/useSettings";

interface OverviewCardStateProps {
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyMessage: string;
  children: ReactNode;
  className?: string;
}

export default function OverviewCardState({
  isLoading = false,
  errorMessage,
  onRetry,
  isEmpty = false,
  emptyMessage,
  children,
  className = "py-6",
}: OverviewCardStateProps) {
  const { t } = useSettings();

  if (isLoading) {
    return (
      <div className={`space-y-3 ${className}`} aria-label={t("Loading", "جارٍ التحميل")}>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-3">
            <Skeleton className="w-9 h-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div role="alert" className={`flex flex-col items-center justify-center gap-3 text-center ${className}`}>
        <AlertCircle className="w-5 h-5 text-[#dc2626]" />
        <p className="text-xs text-text-sub leading-relaxed">{errorMessage}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dbe3ef] dark:border-white/15 px-3 py-1.5 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {t("Try again", "حاول مرة أخرى")}
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return <p className={`text-xs text-text-sub text-center ${className}`}>{emptyMessage}</p>;
  }

  return <>{children}</>;
}
