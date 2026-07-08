"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MonthPoint } from "@/lib/metrics";
import { brl } from "@/lib/format";

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: MonthPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-bold first-letter:uppercase">{p.label}</p>
      <p className="mt-0.5 text-muted-foreground">
        <span className="font-semibold text-foreground">{brl(p.valor)}</span> recuperados ·{" "}
        {p.recuperados} paciente{p.recuperados === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export function EvolutionChart({ data }: { data: MonthPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="receita" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#be185d" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#be185d" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#eceae6" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#898781", fontSize: 12 }}
          dy={8}
        />
        <YAxis
          width={52}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#898781", fontSize: 12 }}
          tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10} mil` : `${v}`)}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#d6d3d1", strokeDasharray: "4 4" }} />
        <Area
          type="monotone"
          dataKey="valor"
          stroke="#be185d"
          strokeWidth={2}
          fill="url(#receita)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 2, stroke: "#ffffff", fill: "#be185d" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
