import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { IconAction } from "../components/parts";

export const INPUT =
  "h-10 w-full rounded-lg border border-[#c5cede] bg-white px-3 text-sm text-text-ink outline-none focus-visible:border-[#4f3fe3] focus-visible:ring-2 focus-visible:ring-[#4f3fe3]/40 dark:border-white/25 dark:bg-[#151b36]";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-xs font-bold text-text-ink">{title}</h3>
      {children}
    </section>
  );
}

interface ToggleProps {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, hint, checked, disabled = false, onChange }: ToggleProps) {
  return (
    <label className={`flex items-center justify-between gap-3 py-1.5 ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-text-ink">{label}</span>
        {hint && <span className="block text-xs leading-relaxed text-text-sub">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="flex h-6 w-11 shrink-0 items-center rounded-full bg-[#7c8799] p-0.5 transition-colors peer-checked:justify-end peer-checked:bg-[#4f3fe3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#4f3fe3] dark:peer-focus-visible:outline-[#a99cff]"
      >
        <span className="size-5 rounded-full bg-white shadow-sm" />
      </span>
    </label>
  );
}

interface StepperProps {
  label: string;
  value: number;
  less: string;
  more: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, less, more, min, max, onChange }: StepperProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-1 flex-col items-center gap-1">
      <span className="text-xs text-text-sub">{label}</span>
      <div className="flex w-full items-center justify-between rounded-lg border border-[#c5cede] dark:border-white/25">
        <IconAction label={less} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus className="size-4" />
        </IconAction>
        <output className="text-sm font-bold text-text-ink tabular-nums">{value}</output>
        <IconAction label={more} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus className="size-4" />
        </IconAction>
      </div>
    </div>
  );
}
