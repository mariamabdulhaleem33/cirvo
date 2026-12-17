import { WORKFLOW_STEPS } from "@/constants/landing/LandingHome";

export default function WorkflowStepsSection() {
  return (
    <section className="w-full bg-bg-secondary py-16">
      <div className="max-w-7xl mx-auto px-8 space-y-10">
        <div className="flex flex-col justify-start items-center text-center max-w-2xl mx-auto space-y-2.5">
          <h2 className="text-3xl font-bold tracking-tight text-text-ink">
            From schedule to report, without anyone filling a sheet
          </h2>
          <p className="text-sm text-text-sub max-w-xl">
            Attendance is calculated from what actually happens in the office,
            not from what was planned.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-bg-primary border border-[#e5e7eb] p-6 space-y-3"
            >
              <span className="inline-block text-2xl font-bold text-text-hint ">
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
