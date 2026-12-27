import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface SectionCardProps {
  title: string;
  actionLabel?: string;
  actionTo?: string;
  onActionClick?: () => void;
  children: ReactNode;
  className?: string;
}

export function SectionCard({
  title,
  actionLabel,
  actionTo,
  onActionClick,
  children,
  className = "",
}: SectionCardProps) {
  return (
    <section
      className={`rounded-2xl border border-[#e5e7eb] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 flex flex-col gap-4 min-w-0 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm sm:text-base font-semibold text-text-ink">
          {title}
        </h3>

        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="text-xs font-medium text-text-hint hover:underline shrink-0"
          >
            {actionLabel}
          </Link>
        )}

        {actionLabel && !actionTo && onActionClick && (
          <button
            type="button"
            onClick={onActionClick}
            className="text-xs font-medium text-text-hint hover:underline shrink-0 cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
      </div>

      <div className="min-w-0">{children}</div>
    </section>
  );
}
