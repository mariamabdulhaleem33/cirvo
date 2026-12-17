import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import AccessLinksCard from "./AccessLinksCard";
import RecordingsDriveCard from "./RecordingsDriveCard";
import ReportsCard from "./ReportsCard";
import SchedulesCard from "./SchedulesCard";
import SmartAttendanceCard from "./SmartAttendanceCard";
import VirtualOfficeCard from "./VirtualOfficeCard";

export default function SixPartsSection() {
  return (
    <section className="w-full bg-white py-20">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-[2rem] font-bold tracking-tight text-text-ink">
            {SIX_PARTS_DATA.heading}
          </h2>
          <p className="text-xs sm:text-sm text-text-sub">
            {SIX_PARTS_DATA.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <VirtualOfficeCard />
          <div className="lg:col-span-5 flex flex-col gap-5">
            <SmartAttendanceCard />
            <ReportsCard />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <SchedulesCard />
          <RecordingsDriveCard />
          <AccessLinksCard />
        </div>
      </div>
    </section>
  );
}