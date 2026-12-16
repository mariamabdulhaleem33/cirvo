import { Link } from "react-router-dom";
import { HERO_DATA } from "@/constants/Landing";
import officeSceneSrc from "@/assets/images/VirtualOfficeScene.png";
import Btn from "../../ui/Btn";


export default function HeroSection() {
  return (
    <section className="w-full bg-linear-to-r from-[#f7f7fc] via-[#f2f4fd] to-[#d9e8fc] py-14">
      <div className="max-w-7xl mx-auto px-8 flex items-center justify-between gap-12">
        <div className="w-[46%] flex flex-col items-start space-y-6">
          <h1 className="text-[3.25rem] leading-[1.08] font-bold tracking-tight text-text-ink">
            {HERO_DATA.title}
          </h1>

          <p className="text-sm leading-relaxed text-text-sub max-w-xl">
            {HERO_DATA.subtitle}
          </p>

          <div className="flex items-center gap-4 pt-1">
            <Link to={HERO_DATA.primaryCta.to} className="w-fit">
              <Btn type="main" label={HERO_DATA.primaryCta.label} />
            </Link>
            <div className="w-fit">
              <Btn
                type="secondary"
                LinkLabel={HERO_DATA.secondaryCta.label}
                LinkTo={HERO_DATA.secondaryCta.to}
              />
            </div>
          </div>
        </div>

        <div className="w-[54%] flex justify-end">
          <div className="relative w-full max-w-155 rounded-3xl overflow-hidden bg-[#081242] shadow-xl">
              <img
                src={officeSceneSrc}
                alt="Cirvo virtual office"
                className="w-full h-auto object-cover block"
              />

            <div className="absolute top-4 left-4 rounded-xl bg-white/95 px-3.5 py-2 shadow-md flex items-start gap-2">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-text-ink leading-tight">
                  {HERO_DATA.joinedBadge.title}
                </p>
                <p className="text-[11px] text-text-sub mt-0.5">
                  {HERO_DATA.joinedBadge.meta}
                </p>
              </div>
            </div>

            <div className="absolute bottom-4 right-4 rounded-xl bg-white/95 px-3.5 py-2 shadow-md flex items-start gap-2">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-text-ink leading-tight">
                  {HERO_DATA.recordingBadge.title}
                </p>
                <p className="text-[11px] text-text-sub mt-0.5">
                  {HERO_DATA.recordingBadge.meta}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}