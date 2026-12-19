import type { TeamKpiSnapshot } from "@/types/dashboard/admin/adminOverview";

interface OverviewKpiGridProps {
  kpi: TeamKpiSnapshot;
}

export default function OverviewKpiGrid({ kpi }: OverviewKpiGridProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl bg-linear-to-r from-[#1d8cf8] via-[#4f7df9] to-[#7c6cf6] p-6 text-white flex flex-col justify-between min-h-37">
          <p className="text-sm font-medium text-white/90">Present now</p>
          <div className="space-y-1">
            <p className="text-4xl font-bold leading-none">{kpi.presentNow}</p>
            <p className="text-xs text-white/85">of {kpi.expectedTotal} expected</p>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#e8ecf5] p-6 flex flex-col justify-between min-h-37">
          <p className="text-sm font-medium text-text-sub">On time</p>
          <div className="space-y-1.5">
            <p className="text-4xl font-bold text-text-ink leading-none">
              {kpi.onTime}
            </p>
            <p className="text-xs font-medium text-[#15803d]">
              ▲ {kpi.onTimeDeltaPct}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-[#e8ecf5] p-6 space-y-3">
          <p className="text-sm font-medium text-[#b45309]">Late</p>
          <p className="text-3xl font-bold text-text-ink">{kpi.late}</p>
          <p className="text-xs font-medium text-[#b45309]">▲ {kpi.lateDelta}</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#e8ecf5] p-6 space-y-3">
          <p className="text-sm font-medium text-[#dc2626]">Absent</p>
          <p className="text-3xl font-bold text-text-ink">{kpi.absent}</p>
          <p className="text-xs text-text-sub">final after window</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#e8ecf5] p-6 space-y-3">
          <p className="text-sm font-medium text-text-sub">Pending review</p>
          <p className="text-3xl font-bold text-text-ink">{kpi.pendingReview}</p>
          <p className="text-xs text-text-sub">needs a decision</p>
        </div>
      </div>
    </div>
  );
}