import GlowLogoImg from "@/assets/images/Logo3D.png";
import StarsImg from "@/assets/images/Stars.png";
import Purple from "@/assets/images/Purple.png";
import Blue from "@/assets/images/Blue.png";
import Pink from "@/assets/images/Pink.png";
import Cyan from "@/assets/images/Cyan.png";
import Orange from "@/assets/images/Orange.png";
import Logo from "../ui/Logo";
import { useSettings } from "@/context/SettingsContext";

export default function ArtPanel() {
  const { t } = useSettings();

  return (
    <div className="w-full bg-card">
      <aside className=" relative h-full hidden lg:flex flex-col justify-between p-6 bg-card text-white overflow-hidden select-none">
        <Logo />
        <img
          src={StarsImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <img
          src={GlowLogoImg}
          alt="Cirvo glowing"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-3/8 -translate-x-1/2 -translate-y-3/8 w-2/3 h-auto object-contain"
        />
        <img
          src={Purple}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute start-[20%] top-[27%] w-7 h-7 object-contain"
        />
        <img
          src={Pink}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute start-[20%] top-[56%] w-6 h-6 object-contain"
        />
        <img
          src={Blue}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute end-[11%] top-[18%] w-6 h-6 object-contain"
        />

        <img
          src={Cyan}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute end-[16%] top-[36%] w-6 h-6 object-contain"
        />

        <img
          src={Orange}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute end-[20%] top-[60%] w-7 h-7 object-contain"
        />

        <div className="absolute top-[80%] z-10 max-w-md space-y-3">
          <p className="text-lg font-bold leading-snug text-text-ink-light">
            {t(
              "We stopped chasing attendance sheets. The report is ready before the session ends.",
              "توقّفنا عن ملاحقة كشوف الحضور. يكون التقرير جاهزًا قبل انتهاء الجلسة."
            )}
          </p>
          <p className="text-sm text-text-sub">
            {t("Mona Adel, Program lead at Masar Bootcamp", "منى عادل، قائدة البرنامج في بوتكامب مسار")}
          </p>
        </div>
      </aside>
    </div>
  );
}
