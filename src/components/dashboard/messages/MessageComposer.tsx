import { Send } from "lucide-react";
import { useSettings } from "@/context/useSettings";

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
}

export default function MessageComposer({
  value,
  onChange,
  onSend,
  disabled = false,
}: MessageComposerProps) {
  const { t } = useSettings();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onSend();
      }}
      className="flex shrink-0 items-center gap-2 border-t border-[#e8ecf5] dark:border-white/10 p-3 sm:gap-3 sm:p-4"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("Write a message", "اكتب رسالة")}
        disabled={disabled}
        aria-label={t("Write a message", "اكتب رسالة")}
        className="h-11 min-w-0 flex-1 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5] disabled:opacity-50 sm:px-4"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-linear-to-r from-[#5b8df9] to-[#22c3ee] px-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
      >
        <Send className="w-4 h-4" />{t("Send", "إرسال")}</button>
    </form>
  );
}
