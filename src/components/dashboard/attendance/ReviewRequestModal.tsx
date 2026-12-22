import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface ReviewRequestModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export default function ReviewRequestModal({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
}: ReviewRequestModalProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) setReason("");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-bold text-text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-text-sub">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason.trim()) return;
            onSubmit(reason.trim());
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-ink">
              Reason
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this attendance record should be reviewed..."
              className="w-full rounded-xl border border-[#dce3ef] bg-white p-3 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-[#e2e8f0] text-xs font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-xl bg-[#2589f5] text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              Send request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}