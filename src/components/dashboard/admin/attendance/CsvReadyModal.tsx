import { useEffect, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";

interface CsvReadyModalProps {
  open: boolean;
  csvText: string;
  fileName?: string;
  onClose: () => void;
}

export default function CsvReadyModal({
  open,
  csvText,
  fileName = "attendance.csv",
  onClose,
}: CsvReadyModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(csvText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">CSV ready</h2>
            <p className="text-sm text-text-sub">
              Copy it into a spreadsheet or download the file. Respects your role and timezone.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV modal"
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="h-64 overflow-auto rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-xs leading-relaxed text-text-ink font-mono whitespace-pre">
          {csvText}
        </pre>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-[#dce3ef] bg-white text-sm font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-[#dce3ef] bg-white text-sm font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-linear-to-r from-[#5b8df9] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy CV
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}