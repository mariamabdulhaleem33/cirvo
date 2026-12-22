import { useSettings } from "@/context/SettingsContext";
interface StudentAttendanceStatsProps {
  attendanceRate: number;
  rateNote: string;
  onTime: number;
  late: number;
  absent: number;
  excused: number;
}

export default function StudentAttendanceStats({
  attendanceRate,
  rateNote,
  onTime,
  late,
  absent,
  excused,
}: StudentAttendanceStatsProps) {
  const { t } = useSettings();

  const counters = [
    { label: "On time", value: onTime },
    { label: "Late", value: late },
    { label: "Absent", value: absent },
    { label: "Excused", value: excused },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <div className="rounded-2xl bg-[linear-gradient(120deg,#0b1021_0%,#0c1f33_48%,#0b4a5e_100%)] p-5 text-white flex flex-col justify-between min-h-30">
        <p className="text-xs font-medium text-white/75">{t("Attendance rate", "نسبة الحضور")}</p>
        <p className="text-3xl font-bold tabular-nums">{attendanceRate}%</p>
        <p className="text-xs text-white/80">{rateNote}</p>
      </div>

      {counters.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 flex flex-col justify-between min-h-30"
        >
          <p className="text-xs font-medium text-text-sub">{item.label}</p>
          <p className="text-3xl font-bold text-text-ink tabular-nums">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
