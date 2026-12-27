import type { ReactNode } from "react";

interface OfficeMessageProps {
  title: string;
  busy?: boolean;

  children?: ReactNode;
  actions?: ReactNode;
}

export default function OfficeMessage({ title, busy = false, children, actions }: OfficeMessageProps) {
  return (
    <div className="flex size-full items-center justify-center bg-[#12153a] p-4">
      <div
        role={busy ? "status" : "alert"}
        className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-bg-secondary"
      >
        {busy && (
          <span
            aria-hidden="true"
            className="mx-auto block size-8 animate-spin rounded-full border-3 border-[#dcd7ff] border-t-[#4f3fe3] motion-reduce:animate-none"
          />
        )}
        <h2 className="text-base font-bold text-text-ink">{title}</h2>
        {children && <div className="space-y-2 text-sm leading-relaxed text-text-sub">{children}</div>}
        {actions && <div className="flex flex-wrap justify-center gap-2 pt-1">{actions}</div>}
      </div>
    </div>
  );
}
