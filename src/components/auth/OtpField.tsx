import type { FieldProps } from "@/types/auth";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "../ui/input-otp";


export function OtpField({ field, value, onChange }: FieldProps) {
  const length = field.otpLength ?? 4;

  return (
    <div className="flex justify-center py-2">
      <InputOTP
        maxLength={length}
        value={value}
        onChange={(val) => onChange(field.name, val)}
      >
        <InputOTPGroup className="gap-3.5">
          {Array.from({ length }, (_, index) => {
            const isFilled = Boolean(value[index]);

            return (
              <InputOTPSlot
                key={index}
                index={index}
                className={`w-13 h-13 rounded-xl border text-lg font-semibold text-text-ink transition-colors ${
                  isFilled
                    ? "bg-[#dcdaf8] dark:bg-[#7c79f2]/20 border-[#7c79f2]"
                    : "bg-bg-secondary border-text-sub dark:border-white/15 data-[active=true]:border-text-hint data-[active=true]:ring-2 data-[active=true]:ring-text-hint/20"
                }`}
              />
            );
          })}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
