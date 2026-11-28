"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
const data = [
  { day: "Mon", revenue: 32000, orders: 38 },
  { day: "Tue", revenue: 42000, orders: 52 },
  { day: "Wed", revenue: 37000, orders: 44 },
  { day: "Thu", revenue: 58000, orders: 68 },
  { day: "Fri", revenue: 49000, orders: 60 },
  { day: "Sat", revenue: 72000, orders: 84 },
  { day: "Sun", revenue: 64000, orders: 76 },
];
const colors = ["var(--primary)", "var(--warning)", "var(--sage)", "var(--sky)"];
export function RevenueChart() {
  return (
    <ResponsiveContainer width="100%" height={255}>
      <AreaChart data={data} margin={{ top: 30, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.19} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
          dy={8}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
          tickFormatter={(n) => `${n / 1000}k`}
        />
        <Tooltip formatter={(v) => `Rs. ${Number(v).toLocaleString()}`} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="var(--primary)"
          strokeWidth={2.5}
          fill="url(#revenue-fill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
export function OrdersChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 25, right: 5, left: -22, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
        />
        <Tooltip />
        <Bar dataKey="orders" fill="var(--primary)" radius={[3, 3, 0, 0]} maxBarSize={25} />
      </BarChart>
    </ResponsiveContainer>
  );
}
export function CategoriesChart() {
  const cats = [
    { name: "Fresh produce", value: 42 },
    { name: "Dairy & eggs", value: 28 },
    { name: "Bakery", value: 18 },
    { name: "Other", value: 12 },
  ];
  return (
    <div>
      <ResponsiveContainer width="100%" height={175}>
        <PieChart>
          <Pie
            data={cats}
            dataKey="value"
            innerRadius={53}
            outerRadius={75}
            paddingAngle={4}
            stroke="none"
          >
            {cats.map((c, i) => (
              <Cell key={c.name} fill={colors[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-3 mt-3">
        {cats.map((c, i) => (
          <div key={c.name} className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <svg width={8} height={8}>
              <circle cx={4} cy={4} r={4} fill={colors[i]} />
            </svg>
            {c.name}
            <strong className="ml-auto text-foreground">{c.value}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
