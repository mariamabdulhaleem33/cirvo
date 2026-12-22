import type { ReactNode } from "react";

interface PreferencesCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export default function PreferencesCard({
  title,
  description,
  children,
}: PreferencesCardProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 sm:p-6 space-y-4">
      <div className="space-y-0.5">
        <h2 className="text-sm font-bold text-text-ink">{title}</h2>
        {description && <p className="text-xs text-text-sub">{description}</p>}
      </div>
      <div className="divide-y divide-[#eef2f7]">{children}</div>
    </div>
  );
}