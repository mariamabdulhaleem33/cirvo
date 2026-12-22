import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PunctualityPoint } from "@/types/dashboard/admin/reports";
import { useSettings } from "@/context/SettingsContext";

interface PunctualityTrendChartProps {
  data: PunctualityPoint[];
}

export default function PunctualityTrendChart({
  data,
}: PunctualityTrendChartProps) {
  const DAY_AR: Record<string, string> = {
    Sat: "السبت", Sun: "الأحد", Mon: "الاثنين", Tue: "الثلاثاء",
    Wed: "الأربعاء", Thu: "الخميس", Fri: "الجمعة",
  };

  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-text-ink">{t("Punctuality trend", "اتجاه الالتزام بالمواعيد")}</h2>
        <span className="text-xs font-semibold text-[#2589f5]">%</span>
      </div>

      <div className="h-55 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="punctualityAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#0e7490" stopOpacity={0.18} />
              </linearGradient>
              <linearGradient id="punctualityLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#cbd5e1" strokeWidth={0.8} />
            <XAxis dataKey="label" hide />
            <YAxis hide domain={[50, 100]} />
            <Tooltip
              labelFormatter={(lbl) => DAY_AR[String(lbl)] ?? lbl}
              formatter={(value) => [`${value}%`, t("Punctuality", "الالتزام بالمواعيد")]}
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#e2e8f0",
                fontSize: "12px",
              }}
            />
            <Area
              type="linear"
              dataKey="value"
              stroke="url(#punctualityLineGrad)"
              strokeWidth={2}
              fill="url(#punctualityAreaFill)"
              dot={(props) =>
                props.index === 0 ? (
                  <circle
                    key={`dot-${props.index}`}
                    cx={props.cx}
                    cy={props.cy}
                    r={4}
                    fill="#2589f5"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                ) : (
                  <g key={`dot-${props.index}`} />
                )
              }
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}