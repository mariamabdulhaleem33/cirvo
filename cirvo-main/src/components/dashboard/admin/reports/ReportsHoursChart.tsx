import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HoursComparisonPoint } from "@/types/dashboard/admin/reports";
import { useSettings } from "@/context/SettingsContext";

interface ReportsHoursChartProps {
  data: HoursComparisonPoint[];
}

export default function ReportsHoursChart({ data }: ReportsHoursChartProps) {
  const DAY_AR: Record<string, string> = {
    Sat: "السبت", Sun: "الأحد", Mon: "الاثنين", Tue: "الثلاثاء",
    Wed: "الأربعاء", Thu: "الخميس", Fri: "الجمعة",
  };

  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <h2 className="text-sm font-bold text-text-ink">{t("Scheduled hours vs verified connected hours", "الساعات المجدولة مقابل ساعات الاتصال الموثقة")}</h2>

      <div className="h-55 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 8, right: 4, left: 1, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#cbd5e1" strokeWidth={0.8} />
            <XAxis dataKey="label" hide />
            <YAxis hide domain={[0, "dataMax + 10"]} />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              labelFormatter={(lbl) => DAY_AR[String(lbl)] ?? lbl}
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Bar
              dataKey="connected"
              name={t("Connected", "المتصل")}
              fill="#2589f5"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <Bar
              dataKey="scheduled"
              name={t("Scheduled", "المجدول")}
              fill="#0f172a"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}