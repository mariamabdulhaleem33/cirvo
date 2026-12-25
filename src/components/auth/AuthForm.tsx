import { useEffect, useMemo, useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  useWatch,
  type FieldValues,
  type Path,
  type Resolver,
} from "react-hook-form";
import type { ZodType } from "zod";
import Btn from "../ui/Btn";
import { AUTH_FORMS_CONFIG } from "@/constants/auth/AuthForms";
import type { AuthFieldConfig, AuthFormKey } from "@/types/auth";
import { OtpField } from "./OtpField";
import { PhoneField } from "./PhoneField";
import { StandardField } from "./StandardField";
import { BackNavigation } from "./BackNavigation";
import authLogo from "@/assets/images/authLogo.png";
import { useLocalized, useSettings } from "@/context/SettingsContext";

interface AuthFormProps {
  formKey: AuthFormKey;
  onSubmit?: (values: Record<string, string>) => void | Promise<void>;
  onValuesChange?: (values: Record<string, string>) => void;
  onBack?: () => void;
  isLoading?: boolean;
  errorMessage?: string | null;
  warningMessage?: string | null;
  initialValues?: Record<string, string>;
  schema?: ZodType<FieldValues>;
  /** Two-step sign-in: resend the SMS code. */
  onResendCode?: () => void;
  resendPending?: boolean;
}

export function AuthForm({
  formKey,
  schema,
  onSubmit,
  onValuesChange,
  onBack,
  isLoading = false,
  errorMessage,
  warningMessage,
  initialValues,
  onResendCode,
  resendPending = false,
}: AuthFormProps) {
  const config = useLocalized(AUTH_FORMS_CONFIG[formKey]);
  const { t } = useSettings();
  const [countryCode, setCountryCode] = useState<string>("+20");
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const defaultValues = useMemo<Record<string, string>>(() => {
    const base: Record<string, string> = {};
    config.fields.forEach((field) => {
      base[field.name] = "";
    });
    if (initialValues) {
      Object.entries(initialValues).forEach(([key, val]) => {
        base[key] = typeof val === "string" ? val : "";
      });
    }
    return base;
  }, [config.fields, initialValues]);

  const resolver = useMemo<Resolver<FieldValues> | undefined>(() => {
    if (!schema) return undefined;
    return zodResolver(schema as never) as unknown as Resolver<FieldValues>;
  }, [schema]);

  const {
    control,
    reset,
    setValue,
    handleSubmit: rhfHandleSubmit,
    formState: { errors },
  } = useForm<FieldValues>({
    resolver,
    mode: "onTouched",
    defaultValues,
  });

  const watchedValues = useWatch({ control }) as Record<string, unknown>;

  useEffect(() => {
    reset(defaultValues);
    const id = window.setTimeout(() => {
      setCountryCode("+20");
      setVisiblePasswords({});
    }, 0);
    return () => window.clearTimeout(id);
  }, [formKey, defaultValues, reset]);

  useEffect(() => {
    if (!onValuesChange) return;
    const normalized: Record<string, string> = {};
    Object.entries(watchedValues).forEach(([key, val]) => {
      normalized[key] = typeof val === "string" ? val : "";
    });
    onValuesChange(normalized);
  }, [watchedValues, onValuesChange]);

  const handleChange = (name: string, value: string) => {
    setValue(name as Path<FieldValues>, value ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const togglePasswordVisibility = (name: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const submitPayload = (rawValues: FieldValues) => {
    const payload: Record<string, string> = {};
    Object.entries(rawValues).forEach(([key, val]) => {
      payload[key] = typeof val === "string" ? val : "";
    });

    const phoneField = config.fields.find((f) => f.type === "tel");
    if (phoneField && payload[phoneField.name]) {
      payload[`${phoneField.name}-code`] = countryCode;
      payload[`${phoneField.name}-full`] =
        `${countryCode}${payload[phoneField.name].replace(/\s+/g, "")}`;
    }

    onSubmit?.(payload);
  };

  const handleLegacySubmit = (e: FormEvent) => {
    e.preventDefault();
    submitPayload(watchedValues);
  };

  const renderField = (field: AuthFieldConfig) => {
    const value =
      typeof watchedValues[field.name] === "string"
        ? (watchedValues[field.name] as string)
        : "";
    const fieldError = errors[field.name]?.message;

    let fieldElement;
    if (field.type === "otp") {
      fieldElement = (
        <OtpField field={field} value={value} onChange={handleChange} />
      );
    } else if (field.type === "tel") {
      fieldElement = (
        <PhoneField
          field={field}
          value={value}
          onChange={handleChange}
          countryCode={countryCode}
          onCountryCodeChange={setCountryCode}
        />
      );
    } else {
      fieldElement = (
        <StandardField
          field={field}
          value={value}
          onChange={handleChange}
          isPassword={field.type === "password"}
          isVisible={!!visiblePasswords[field.name]}
          onTogglePassword={togglePasswordVisibility}
          showForgotPasswordLink={config.showForgotPasswordLink}
        />
      );
    }

    return (
      <div key={field.name} className="space-y-1 min-w-0">
        {fieldElement}
        {typeof fieldError === "string" && fieldError && (
          <p className="text-xs text-red-600">{fieldError}</p>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-none flex flex-col justify-start items-center lg:items-start bg-bg-primary px-4 sm:px-8 lg:px-14 py-8 sm:py-12 lg:py-10 space-y-5 sm:space-y-6 min-w-0">
      {config.backLink && (
        <BackNavigation backLink={config.backLink} onBack={onBack} />
      )}

      <img src={authLogo} alt="cirvo" className="w-24 lg:hidden" />
      <div className="space-y-2.5 w-full">
        <h1 className="text-2xl sm:text-[1.75rem] text-center lg:text-start font-bold text-text-ink">
          {config.title}
        </h1>
        <p className="text-sm text-text-sub lg:max-w-sm  text-center lg:text-start">
          {config.subtitle}
        </p>
      </div>

      <form
        onSubmit={schema ? rhfHandleSubmit(submitPayload) : handleLegacySubmit}
        noValidate
        className="space-y-4 sm:space-y-5 w-full min-w-0"
      >
        {config.fields.map(renderField)}
        <Btn
          type="main"
          label={config.submitLabel}
          isLoading={isLoading}
          buttonType="submit"
        />

        {warningMessage && (
          <div
            role="status"
            className="w-full rounded-xl border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-300"
          >
            {warningMessage}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="w-full rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400"
          >
            {errorMessage}
          </div>
        )}
      </form>

      {onResendCode && (
        <p className="text-center lg:text-start text-xs text-text-sub w-full">
          {t("Didn't get the code?", "لم يصلك الرمز؟")}{" "}
          <button
            type="button"
            onClick={onResendCode}
            disabled={resendPending || isLoading}
            className="font-semibold text-[#4f46e5] dark:text-[#8b9aff] hover:underline disabled:opacity-50 cursor-pointer"
          >
            {t("Resend code", "إعادة إرسال الرمز")}
          </button>
        </p>
      )}

      {formKey === "signin" && (
        <div className="flex justify-center text-sm items-center gap-3 w-full text-text-sub rounded-lg">
          <hr className="flex-1 h-0.5 bg-text-sub" />
          <span>{t("or", "أو")}</span>
          <hr className="flex-1 h-0.5 bg-text-sub" />
        </div>
      )}

      {config.footerLinkLabel && config.footerLinkTo && (
        <Btn
          type="secondary"
          LinkLabel={config.footerLinkLabel}
          LinkTo={config.footerLinkTo}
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