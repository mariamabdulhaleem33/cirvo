import { COUNTRY_CODES } from "@/constants/auth/AuthForms";
import type { FieldProps } from "@/types/auth";
import { Label } from "../ui/label";
import { ChevronDown } from "lucide-react";
import { Input } from "../ui/input";
import { useSettings } from "@/context/SettingsContext";

interface PhoneFieldProps extends FieldProps {
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
}

export function PhoneField({
  field,
  value,
  onChange,
  countryCode,
  onCountryCodeChange,
}: PhoneFieldProps) {
  const { t } = useSettings();
  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === countryCode) ?? COUNTRY_CODES[0];

  return (
    <div className="space-y-2 w-full flex flex-col items-start">
      {field.label && (
        <Label
          htmlFor={field.name}
          className="text-xs font-medium text-text-ink"
        >
          {field.label}
        </Label>
      )}

      <div className="flex items-center gap-2.5 w-full">
        <div className="relative flex items-center h-11 px-3 rounded-lg bg-bg-secondary border border-text-sub dark:border-white/15 text-sm font-medium text-text-ink shrink-0 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <span>{selectedCountry.code}</span>
          <span className="ms-1.5 text-base leading-none" aria-hidden="true">
            {selectedCountry.flag}
          </span>
          <ChevronDown className="w-3.5 h-3.5 ms-1.5 text-text-ink pointer-events-none" />

          <select
            aria-label={t("Country code", "كود الدولة")}
            value={countryCode}
            onChange={(e) => onCountryCodeChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <Input
          id={field.name}
          name={field.name}
          type="tel"
          autoComplete="mobile tel-area-code"
          placeholder={field.placeholder ?? "XXX XXX XXXX"}
          required
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="h-11 flex-1 rounded-lg bg-white dark:bg-white/5 border-text-sub dark:border-white/15 px-3.5 text-sm text-text-ink placeholder:text-text-sub shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus-visible:ring-1 focus-visible:ring-[#4a7cf6] focus-visible:border-[#4a7cf6]"
        />
      </div>
    </div>
  );
}
