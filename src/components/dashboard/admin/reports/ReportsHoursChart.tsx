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

interface ReportsHoursChartProps {
  data: HoursComparisonPoint[];
}

export default function ReportsHoursChart({ data }: ReportsHoursChartProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] bg-white p-5 sm:p-6 space-y-4">
      <h2 className="text-sm font-bold text-text-ink">
        Scheduled hours vs verified connected hours
      </h2>

      <div className="h-55 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 8, right: 4, left: 1, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#cbd5e1" strokeWidth={0.8} />
            <XAxis dataKey="label" hide />
            <YAxis hide domain={[0, "dataMax + 10"]} />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Bar
              dataKey="connected"
              name="Connected"
              fill="#2589f5"
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <Bar
              dataKey="scheduled"
              name="Scheduled"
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