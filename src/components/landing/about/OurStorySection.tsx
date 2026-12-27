import VirtualOfficeScene from "@/components/ui/VirtualOfficeScene";
import { OUR_STORY_DATA } from "@/constants/landing/About";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function OurStorySection() {
  const story = useSiteSection("about", "ourStory", OUR_STORY_DATA);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-5 text-center lg:text-start flex flex-col items-center lg:items-start">
          <h2 className="text-2xl sm:text-[2rem] font-bold tracking-tight text-text-ink">
            {story.title}
          </h2>

          <div className="space-y-4 max-w-lg">
            {story.paragraphs.map((paragraph, idx) => (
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
          <div className="overflow-hidden shadow-[0_20px_50px_rgba(15,23,66,0.14)] dark:shadow-none rounded-2xl">
            <VirtualOfficeScene />
          </div>
        </div>
      </div>
    </section>
  );
}
