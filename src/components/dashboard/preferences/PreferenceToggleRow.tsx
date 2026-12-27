interface PreferenceToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

export default function PreferenceToggleRow({
  title,
  description,
  checked,
  onChange,
}: PreferenceToggleRowProps) {
  return (
    <div className="py-3.5 flex items-center justify-between gap-4">
      <div className="space-y-0.5 min-w-0">
        <p className="text-sm font-medium text-text-ink">{title}</p>
        {description && (
          <p className="text-xs text-text-sub">{description}</p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? "bg-[#2563eb]" : "bg-[#cbd5e1]"
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white dark:bg-bg-secondary shadow-xs transition-transform ${
            checked ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0.5 rtl:-translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
