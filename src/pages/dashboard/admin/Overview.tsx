import { useMemo, useState } from "react";
import AttendanceByDateCard from "@/components/dashboard/admin/overview/AttendanceByDateCard";
import LiveInOfficeCard from "@/components/dashboard/admin/overview/LiveInOfficeCard";
import NeedsReviewCard from "@/components/dashboard/admin/overview/NeedsReviewCard";
import OverviewHeaderBar from "@/components/dashboard/admin/overview/OverviewHeaderBar";
import OverviewKpiGrid from "@/components/dashboard/admin/overview/OverviewKpiGrid";
import PunctualityChartCard from "@/components/dashboard/admin/overview/PunctualityChartCard";
import TeamsComparedCard from "@/components/dashboard/admin/overview/TeamsComparedCard";
import {
  ATTENDANCE_CONTACTS,
  KPI_BY_TEAM,
  LIVE_OFFICE_MEMBERS,
  NEEDS_REVIEW_ITEMS,
  PUNCTUALITY_14_DAYS,
  TEAMS_COMPARED,
} from "@/constants/dashboard/admin/overviewData";
import type { DatePreset, TeamFilter } from "@/types/dashboard/admin/adminOverview";

export default function Overview() {
  const [selectedTeam, setSelectedTeam] = useState<TeamFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("today");
  const [customDate, setCustomDate] = useState("");

  const kpi = KPI_BY_TEAM[selectedTeam];

  const filteredAttendance = useMemo(() => {
    return ATTENDANCE_CONTACTS.filter((row) => {
      const teamMatch = selectedTeam === "all" || row.team === selectedTeam;
      if (datePreset === "custom") return teamMatch;
      return teamMatch && row.dateKey === datePreset;
    });
  }, [selectedTeam, datePreset]);

  const filteredReviews = useMemo(() => {
    if (selectedTeam === "all") return NEEDS_REVIEW_ITEMS;
    return NEEDS_REVIEW_ITEMS.filter((item) => item.team === selectedTeam);
  }, [selectedTeam]);

  const filteredLiveMembers = useMemo(() => {
    if (selectedTeam === "all") return LIVE_OFFICE_MEMBERS;
    return LIVE_OFFICE_MEMBERS.filter((m) => m.team === selectedTeam);
  }, [selectedTeam]);

  return (
    <div className="space-y-6">
      <OverviewHeaderBar
        selectedTeam={selectedTeam}
        onSelectTeam={setSelectedTeam}
        expectedMembers={kpi.expectedTotal}
      />

      <OverviewKpiGrid kpi={kpi} />

      <AttendanceByDateCard
        datePreset={datePreset}
        onChangeDatePreset={setDatePreset}
        customDate={customDate}
        onChangeCustomDate={setCustomDate}
        rows={filteredAttendance}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 h-full">
          <PunctualityChartCard data={PUNCTUALITY_14_DAYS} />
        </div>
        <div className="lg:col-span-5 h-full">
          <NeedsReviewCard items={filteredReviews} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 h-full">
          <LiveInOfficeCard members={filteredLiveMembers} />
        </div>
        <div className="lg:col-span-5 h-full">
          <TeamsComparedCard teams={TEAMS_COMPARED} />
        </div>
      </div>
    </div>
  );
}