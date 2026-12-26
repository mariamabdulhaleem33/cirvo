import {
  WORKFLOW_HEADER,
  WORKFLOW_STEPS,
} from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function WorkflowStepsSection() {
  const steps = useSiteSection("home", "workflowSteps", WORKFLOW_STEPS);
  const header = useSiteSection("home", "workflowHeader", WORKFLOW_HEADER);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col justify-start items-center text-center max-w-2xl mx-auto space-y-2.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-ink">
            {header.title}
          </h2>
          <p className="text-sm text-text-sub max-w-xl">{header.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-bg-primary border border-[#e5e7eb] dark:border-white/10 p-6 space-y-3"
            >
              <span className="inline-block text-2xl font-bold text-text-hint">
                {item.step}
              </span>
              <h3 className="text-base font-semibold text-text-ink">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-text-sub">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
