import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { CONTACT_PAGE_DATA } from "@/constants/landing/Security";
import { useSettings } from "@/context/SettingsContext";
import { useContactMutation, useSiteSection } from "@/hooks/queries/useSiteQueries";
import Btn from "@/components/ui/Btn";

export interface ContactFormValues {
  name: string;
  organization: string;
  countryCode: string;
  phone: string;
  email: string;
  teamSize: string;
  message: string;
}

type ContactField = keyof Pick<
  ContactFormValues,
  "name" | "organization" | "phone" | "email" | "message"
>;

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  organization: "",
  countryCode: CONTACT_PAGE_DATA.en.countryCodes[0].code,
  phone: "",
  email: "",
  teamSize: CONTACT_PAGE_DATA.en.teamSizes[0],
  message: "",
};

const inputClass =
  "w-full h-11 rounded-lg border bg-white dark:bg-white/5 px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5]";
const inputBorder = (hasError: boolean) =>
  hasError ? "border-[#dc2626]" : "border-[#cbd5e1] dark:border-white/15";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactFormCard() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const contactMutation = useContactMutation();
  const contactData = useSiteSection("contact", "contact", CONTACT_PAGE_DATA);
  const { t } = useSettings();

  const setField = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: Partial<Record<ContactField, string>> = {};
    if (!values.name.trim()) next.name = t("Name is required.", "الاسم مطلوب.");
    if (!values.organization.trim())
      next.organization = t("Organization is required.", "المؤسسة مطلوبة.");
    if (!values.email.trim()) next.email = t("Email is required.", "البريد الإلكتروني مطلوب.");
    else if (!EMAIL_RE.test(values.email.trim()))
      next.email = t("Enter a valid email address.", "أدخل بريدًا إلكترونيًا صحيحًا.");
    if (!values.message.trim()) next.message = t("Message is required.", "الرسالة مطلوبة.");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const phone = values.phone.trim()
      ? `${values.countryCode}${values.phone.replace(/[\s-]/g, "")}`
      : null;

    contactMutation.mutate(
      {
        name: values.name.trim(),
        organization: values.organization.trim(),
        email: values.email.trim(),
        phone,
        team_size: values.teamSize || null,
        message: values.message.trim(),
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          setErrors({});
          setValues(INITIAL_VALUES);
          toast.success(
            t(
              "Thanks! Your message has been sent.",
              "شكرًا! تم إرسال رسالتك."
            )
          );
        },
        onError: (error) => {
          const apiError = error as {
            status?: number;
            message?: string;
            errors?: Record<string, string[]>;
          };

          if (apiError.status === 422 && apiError.errors) {
            const fieldErrors: Partial<Record<ContactField, string>> = {};
            for (const [field, messages] of Object.entries(apiError.errors)) {
              if (field in values && messages?.[0]) {
                fieldErrors[field as ContactField] = messages[0];
              }
            }
            setErrors(fieldErrors);
            toast.error(
              apiError.message ??
                t("Please check the highlighted fields.", "راجع الحقول المحددة.")
            );
            return;
          }

          if (apiError.status === 429) {
            toast.error(
              t(
                "Too many messages. Please try again in an hour.",
                "رسائل كثيرة. حاول مرة أخرى بعد ساعة."
              )
            );
            return;
          }

          toast.error(
            apiError.message ??
              t("Could not send your message. Try again.", "تعذر إرسال رسالتك. حاول مجددًا.")
          );
        },
      }
    );
  };

  const errorText = (field: ContactField) =>
    errors[field] ? (
      <p className="text-[11px] font-medium text-[#dc2626] dark:text-[#f87171]">
        {errors[field]}
      </p>
    ) : null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#cfd6e4] dark:border-white/10 p-5 sm:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.05)] dark:shadow-none space-y-5"
    >
      <h2 className="text-lg sm:text-xl font-bold text-text-ink">
        {contactData.formTitle}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium text-text-ink"
          >
            {contactData.formLabels?.name || t("Name", "الاسم")}
          </label>
          <input
            id="contact-name"
            type="text"
            value={values.name}
            onChange={(e) => setField("name", e.target.value)}
            className={`${inputClass} ${inputBorder(Boolean(errors.name))}`}
          />
          {errorText("name")}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-org"
            className="block text-xs font-medium text-text-ink"
          >
            {contactData.formLabels?.organization || t("Organization", "المؤسسة")}
          </label>
          <input
            id="contact-org"
            type="text"
            value={values.organization}
            onChange={(e) => setField("organization", e.target.value)}
            className={`${inputClass} ${inputBorder(Boolean(errors.organization))}`}
          />
          {errorText("organization")}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-medium text-text-ink"
          >
            {contactData.formLabels?.phone || t("Phone number", "رقم الموبايل")}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <select
                aria-label={t("Country code", "كود الدولة")}
                value={values.countryCode}
                onChange={(e) => setField("countryCode", e.target.value)}
                className="appearance-none h-11 rounded-lg border border-[#cbd5e1] dark:border-white/15 bg-white dark:bg-white/5 ps-3 pe-7 text-xs font-medium text-text-ink focus:outline-none focus:border-[#4f46e5] cursor-pointer"
              >
                {contactData.countryCodes.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code} ({item.label})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-sub pointer-events-none absolute end-2 top-1/2 -translate-y-1/2" />
            </div>

            <input
              id="contact-phone"
              type="tel"
              dir="ltr"
              value={values.phone}
              onChange={(e) => setField("phone", e.target.value)}
              className={`${inputClass} ${inputBorder(Boolean(errors.phone))}`}
            />
          </div>
          {errorText("phone")}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium text-text-ink"
          >
            {contactData.formLabels?.email || t("Email", "البريد الإلكتروني")}
          </label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            className={`${inputClass} ${inputBorder(Boolean(errors.email))}`}
          />
          {errorText("email")}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-team-size"
          className="block text-xs font-medium text-text-ink"
        >
          {contactData.formLabels?.teamSize || t("Team size", "حجم الفريق")}
        </label>
        <div className="relative">
          <select
            id="contact-team-size"
            value={values.teamSize}
            onChange={(e) => setField("teamSize", e.target.value)}
            className="appearance-none w-full h-11 rounded-lg border border-[#cbd5e1] dark:border-white/15 bg-white dark:bg-white/5 px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5] cursor-pointer"
          >
            {contactData.teamSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium text-text-ink"
        >
          {contactData.formLabels?.message || t("Your message", "رسالتك")}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          className={`w-full rounded-lg bg-white dark:bg-white/5 p-3.5 text-sm text-text-ink resize-none focus:outline-none focus:border-[#4f46e5] border ${inputBorder(
            Boolean(errors.message)
          )}`}
        />
        {errorText("message")}
      </div>

      {submitted && (
        <p className="text-xs font-medium text-[#1e8e3e] dark:text-[#4ade80]">
          {contactData.sentMessage ||
            t(
              "Thanks! Your message has been recorded. We'll reply within one business day.",
              "شكرًا! رسالتك اتسجلت. هنرد عليك خلال يوم عمل واحد."
            )}
        </p>
      )}

      <Btn
        type="main"
        label={contactData.submitLabel}
        buttonType="submit"
        isLoading={contactMutation.isPending}
      />
    </form>
  );
}
