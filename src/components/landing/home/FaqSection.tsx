import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { FAQ_ITEMS } from "@/constants/landing/LandingHome";

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(-1);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="w-full bg-bg-secondary py-20">
      <div className="max-w-3xl mx-auto px-8 space-y-9">
        <h2 className="text-center text-[2rem] leading-tight font-bold tracking-tight text-text-ink">
          Questions teams ask before switching
        </h2>

        <div className="space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-bg-primary transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left text-xs sm:text-sm font-medium text-text-ink cursor-pointer"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <Minus className="w-3.5 h-3.5 text-text-sub shrink-0" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-text-sub shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-6 pb-4 pt-0.5 text-xs leading-relaxed text-text-sub">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
