import { useState } from "react";
import { X } from "lucide-react";

interface EmailScheduleModalProps {
  open: boolean;
  onClose: () => void;
  onSchedule: (payload: { frequency: string; recipients: string }) => void;
}

export default function EmailScheduleModal({
  open,
  onClose,
  onSchedule,
}: EmailScheduleModalProps) {
  const [frequency, setFrequency] = useState("Weekly");
  const [recipients, setRecipients] = useState(
    "mona@masar.academy, ops@masar.academy"
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipients.trim()) return;
    onSchedule({ frequency, recipients: recipients.trim() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">Email schedule</h2>
            <p className="text-sm text-text-sub">
              Send this report automatically.
            </p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="sr-only">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#dce3ef] bg-white px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
            >
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">
              Recipients
            </label>
            <input
              type="text"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              placeholder="name@company.com, ops@company.com"
              className="w-full h-11 rounded-xl border border-[#1e293b]/70 bg-white px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] bg-white text-sm font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              Schedule report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}