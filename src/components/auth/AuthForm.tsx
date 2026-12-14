import { useEffect, useState, type FormEvent } from "react";
import Btn from "../ui/Btn";
import { AUTH_FORMS_CONFIG } from "@/constants/AuthForms";
import type { AuthFieldConfig, AuthFormKey } from "@/types/auth";
import { OtpField } from "./OtpField";
import { PhoneField } from "./PhoneField";
import { StandardField } from "./StandardField";
import { BackNavigation } from "./BackNavigation";

interface AuthFormProps {
  formKey: AuthFormKey;
  onSubmit?: (values: Record<string, string>) => void | Promise<void>;
  onBack?: () => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

export function AuthForm({
  formKey,
  onSubmit,
  onBack,
  isLoading = false,
  errorMessage,
}: AuthFormProps) {
  const config = AUTH_FORMS_CONFIG[formKey];
  const [values, setValues] = useState<Record<string, string>>({});
  const [countryCode, setCountryCode] = useState<string>("+20");
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    setValues({});
    setCountryCode("+20");
    setVisiblePasswords({});
  }, [formKey]);

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const togglePasswordVisibility = (name: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const phoneField = config.fields.find((f) => f.type === "tel");
    const payload: Record<string, string> = { ...values };

    if (phoneField && payload[phoneField.name]) {
      payload[`${phoneField.name}-code`] = countryCode;
      payload[`${phoneField.name}-full`] =
        `${countryCode}${payload[phoneField.name].replace(/\s+/g, "")}`;
    }

    onSubmit?.(payload);
  };

  const renderField = (field: AuthFieldConfig) => {
    const value = values[field.name] ?? "";

    if (field.type === "otp") {
      return (
        <OtpField
          key={field.name}
          field={field}
          value={value}
          onChange={handleChange}
        />
      );
    }

    if (field.type === "tel") {
      return (
        <PhoneField
          key={field.name}
          field={field}
          value={value}
          onChange={handleChange}
          countryCode={countryCode}
          onCountryCodeChange={setCountryCode}
        />
      );
    }

    return (
      <StandardField
        key={field.name}
        field={field}
        value={value}
        onChange={handleChange}
        isPassword={field.type === "password"}
        isVisible={!!visiblePasswords[field.name]}
        onTogglePassword={togglePasswordVisibility}
        showForgotPasswordLink={config.showForgotPasswordLink}
      />
    );
  };

  return (
    <div className="w-full flex flex-col justify-start items-start bg-bg-primary px-6 sm:px-12 lg:px-15 py-12 lg:py-20 space-y-6">
      {config.backLink && (
        <BackNavigation backLink={config.backLink} onBack={onBack} />
      )}

      <div className="space-y-3 w-full">
        <h1 className="text-[1.75rem] font-bold text-text-ink">
          {config.title}
        </h1>
        <p className="text-sm text-text-sub max-w-sm">{config.subtitle}</p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="w-full rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-600"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 w-full">
        {config.fields.map(renderField)}
        <Btn type="main" label={config.submitLabel} isLoading={isLoading} />
      </form>

      {formKey === "signin" && (
        <div className="flex justify-center text-sm items-center gap-3 w-full text-text-sub rounded-lg">
          <hr className="flex-1 h-0.5 bg-text-sub" />
          <span>or</span>
          <hr className="flex-1 h-0.5 bg-text-sub" />
        </div>
      )}

      {config.footerLinkLabel && config.footerLinkTo && (
        <Btn
          type="footer"
          footerLinkLabel={config.footerLinkLabel}
          footerLinkTo={config.footerLinkTo}
        />
      )}

      {config.footerText && (
        <p className="text-center self-center text-xs text-text-sub max-w-sm">
          {config.footerText}
        </p>
      )}
    </div>
  );
}