import type { FieldProps } from "@/types/auth";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import ShowPassBtn from "../ui/ShowPassBtn";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { useSettings } from "@/context/SettingsContext";


interface StandardFieldProps extends FieldProps {
  isPassword: boolean;
  isVisible: boolean;
  onTogglePassword: (name: string) => void;
  showForgotPasswordLink?: boolean;
  error?:ReactNode;
}

export function StandardField({
  field,
  value,
  onChange,
  isPassword,
  isVisible,
  onTogglePassword,
  showForgotPasswordLink,
  error
}: StandardFieldProps) {
  const { t } = useSettings();

  return (
    <div className="space-y-2 w-full flex flex-col items-start">
      {field.label && (
        <Label htmlFor={field.name} className="text-xs font-medium text-text-ink">
          {field.label}
        </Label>
      )}

      <div className="relative w-full">
        <Input
          id={field.name}
          name={field.name}
          type={isPassword && isVisible ? "text" : field.type}
          placeholder={field.placeholder}
          required
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="h-11 rounded-lg bg-white dark:bg-white/5 border-text-sub dark:border-white/15 px-3.5 pe-10 text-sm text-text-ink placeholder:text-text-sub shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus-visible:ring-1 focus-visible:ring-[#4a7cf6] focus-visible:border-[#4a7cf6]"
        />

        {isPassword && (
          <ShowPassBtn
            onClick={() => onTogglePassword(field.name)}
            isVisible={isVisible}
          />
        )}
      </div>
        {error}
      {isPassword && showForgotPasswordLink && (
        <Link
          to="/auth/forgot-password"
          className="text-xs self-end font-semibold text-text-hint hover:text-brand-azure hover:underline"
        >
          {t("Forgot password?", "نسيت كلمة المرور؟")}
        </Link>
      )}
    </div>
  );
}