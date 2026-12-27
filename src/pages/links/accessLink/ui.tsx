import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import authLogo from "@/assets/images/authLogo.png";
import { fieldError } from "./logic";

interface FieldProps extends ComponentProps<typeof Input> {
  label: string;
  hint?: string;
  error?: string;
}

export function Field({ label, hint, error, ...input }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs font-medium text-text-ink">
        {label}
      </Label>
      <Input
        id={id}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className="h-11 rounded-lg border-text-sub bg-white px-3.5 text-sm text-text-ink focus-visible:border-[#4a7cf6] focus-visible:ring-1 focus-visible:ring-[#4a7cf6] dark:border-white/15 dark:bg-white/5"
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={`text-xs ${error ? "text-red-600 dark:text-red-400" : "text-text-sub"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Problem({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
    >
      {children}
    </p>
  );
}

export function Refusal({ error, fields = [] }: { error: unknown; fields?: string[] }) {
  const { t } = useSettings();
  if (!error || fields.some((field) => fieldError(error, field))) return null;
  return (
    <Problem>
      {apiErrorMessage(error, t("That didn't work. Check your connection and try again.", "لم ينجح ذلك. تحقق من اتصالك وحاول مرة أخرى."))}
    </Problem>
  );
}

export function Loading() {
  const { t } = useSettings();
  return (
    <p role="status" className="flex items-center gap-3 text-sm text-text-sub">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-3 border-[#dcd7ff] border-t-[#4f3fe3] motion-reduce:animate-none"
      />
      {t("One moment…", "لحظة من فضلك…")}
    </p>
  );
}

export function Sheet({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 px-4 pt-20 pb-10 sm:px-8 lg:px-14">
      <img src={authLogo} alt="cirvo" className="w-24 lg:hidden" />
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-text-ink sm:text-[1.75rem]">{title}</h1>
        {note && <p className="text-sm text-text-sub">{note}</p>}
      </header>
      {children}
    </div>
  );
}
