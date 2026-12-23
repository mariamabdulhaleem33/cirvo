import { useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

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
  const { t } = useSettings();

  const [copied, setCopied] = useState(false);

  // Reset the copied flag when the modal closes (render-adjust, no effect).
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) setCopied(false);
  }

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
      <div className="w-full max-w-2xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("CSV ready", "ملف CSV جاهز")}</h2>
            <p className="text-sm text-text-sub">{t("Copy it into a spreadsheet or download the file. Respects your role and timezone.", "انسخه في جدول بيانات أو حمّل الملف. يحترم دورك ومنطقتك الزمنية.")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close CSV modal", "إغلاق نافذة CSV")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <pre className="h-64 overflow-auto rounded-2xl border border-[#e2e8f0] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 p-4 text-xs leading-relaxed text-text-ink font-mono whitespace-pre">
          {csvText}
        </pre>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
          >{t("Close", "إغلاق")}</button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
          >
            <Download className="w-4 h-4" />{t("Download CSV", "تحميل CSV")}</button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-linear-to-r from-[#5b8df9] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />{t("Copied", "تم النسخ")}</>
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