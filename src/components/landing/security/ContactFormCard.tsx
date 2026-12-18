import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { CONTACT_PAGE_DATA } from "@/constants/landing/Security";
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

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  organization: "",
  countryCode: CONTACT_PAGE_DATA.countryCodes[0].code,
  phone: "",
  email: "",
  teamSize: CONTACT_PAGE_DATA.teamSizes[0],
  message: "",
};

export default function ContactFormCard() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#cfd6e4] p-6 sm:p-8 shadow-[0_10px_30px_rgba(15,23,42,0.05)] space-y-5"
    >
      <h2 className="text-lg sm:text-xl font-bold text-text-ink">
        {CONTACT_PAGE_DATA.formTitle}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium text-text-ink"
          >
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            className="w-full h-11 rounded-lg border border-[#cbd5e1] px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-org"
            className="block text-xs font-medium text-text-ink"
          >
            Organization
          </label>
          <input
            id="contact-org"
            type="text"
            value={values.organization}
            onChange={(e) =>
              setValues({ ...values, organization: e.target.value })
            }
            className="w-full h-11 rounded-lg border border-[#cbd5e1] px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-medium text-text-ink"
          >
            Phone number
          </label>
          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <select
                aria-label="Country code"
                value={values.countryCode}
                onChange={(e) =>
                  setValues({ ...values, countryCode: e.target.value })
                }
                className="appearance-none h-11 rounded-lg border border-[#cbd5e1] bg-white pl-3 pr-7 text-xs font-medium text-text-ink focus:outline-none focus:border-[#4f46e5] cursor-pointer"
              >
                {CONTACT_PAGE_DATA.countryCodes.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code} ({item.label})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-sub pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            <input
              id="contact-phone"
              type="tel"
              value={values.phone}
              onChange={(e) => setValues({ ...values, phone: e.target.value })}
              className="w-full h-11 rounded-lg border border-[#cbd5e1] px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium text-text-ink"
          >
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            className="w-full h-11 rounded-lg border border-[#cbd5e1] px-3.5 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-team-size"
          className="block text-xs font-medium text-text-ink"
        >
          Team size
        </label>
        <div className="relative">
          <select
            id="contact-team-size"
            value={values.teamSize}
            onChange={(e) => setValues({ ...values, teamSize: e.target.value })}
            className="appearance-none w-full h-11 rounded-lg border border-[#cbd5e1] bg-white px-3.5 pr-9 text-sm text-text-ink focus:outline-none focus:border-[#4f46e5] cursor-pointer"
          >
            {CONTACT_PAGE_DATA.teamSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium text-text-ink"
        >
          Your message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={values.message}
          onChange={(e) => setValues({ ...values, message: e.target.value })}
          className="w-full rounded-lg border border-[#cbd5e1] p-3.5 text-sm text-text-ink resize-none focus:outline-none focus:border-[#4f46e5]"
        />
      </div>

      {submitted && (
        <p className="text-xs font-medium text-[#1e8e3e]">
          Thanks! Your message has been recorded. We&apos;ll reply within one
          business day.
        </p>
      )}

      <Btn type="main" label={CONTACT_PAGE_DATA.submitLabel} />
    </form>
  );
}
