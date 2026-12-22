import { Send } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
}

export default function MessageComposer({
  value,
  onChange,
  onSend,
}: MessageComposerProps) {
  const { t } = useSettings();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onSend();
      }}
      className="p-4 border-t border-[#e8ecf5] dark:border-white/10 flex items-center gap-3"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("Write a message", "اكتب رسالة")}
        className="flex-1 h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-4 text-sm text-text-ink placeholder:text-text-sub focus:outline-none focus:border-[#2589f5]"
      />
      <button
        type="submit"
        className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-linear-to-r from-[#5b8df9] to-[#22c3ee] text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
      >
        <Send className="w-4 h-4" />{t("Send", "إرسال")}</button>
    </form>
  );
}