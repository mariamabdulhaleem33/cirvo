import { Clock, Globe, Mail, Phone } from "lucide-react";
import ContactFormCard from "@/components/landing/security/ContactFormCard";
import { CONTACT_PAGE_DATA } from "@/constants/landing/Security";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { ContactInfoIconType } from "@/types/landing";

const INFO_ICON_MAP: Record<ContactInfoIconType, typeof Mail> = {
  mail: Mail,
  phone: Phone,
  clock: Clock,
  globe: Globe,
};

export default function Contact() {
  const contactData = useSiteSection("contact", "contact", CONTACT_PAGE_DATA);

  return (
    <main className="w-full bg-hero-section pt-12 pb-14 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-4">
          <span className="inline-flex items-center rounded-full bg-[#dde2fc] dark:bg-[#4f56d3]/20 px-3.5 py-1 text-[11px] font-medium text-[#4f56d3] dark:text-[#a5a0ff]">
            {contactData.pill}
          </span>

          <h1 className="max-w-2xl text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-text-ink">
            {contactData.title}
          </h1>

          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-text-sub">
            {contactData.subtitle}
          </p>
        </div>

        {/* Form + Contact Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7">
            <ContactFormCard />
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {contactData.infoCards.map((card) => {
              const Icon = INFO_ICON_MAP[card.icon];

              return (
                <div
                  key={card.id}
                  className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 px-5 py-4 flex items-center gap-4 shadow-[0_6px_20px_rgba(37,56,128,0.04)] dark:shadow-none"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBgClass} ${card.iconColorClass}`}
                  >
                    <Icon className="w-4 h-4 stroke-2" />
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11px] text-text-sub">{card.label}</p>
                    <p className="text-sm font-bold text-text-ink truncate">
                      {card.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
