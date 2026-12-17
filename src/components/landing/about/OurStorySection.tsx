import VirtualOfficeScene from "@/components/ui/VirtualOfficeScene";
import { OUR_STORY_DATA } from "@/constants/landing/About";

export default function OurStorySection() {
  return (
    <section className="w-full bg-bg-secondary py-20">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="text-2xl sm:text-[2rem] font-bold tracking-tight text-text-ink">
            {OUR_STORY_DATA.title}
          </h2>

          <div className="space-y-4 max-w-lg">
            {OUR_STORY_DATA.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-[15px] leading-relaxed text-text-sub"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden shadow-[0_20px_50px_rgba(15,23,66,0.14)]">
            <VirtualOfficeScene/>
          </div>
        </div>
      </div>
    </section>
  );
}