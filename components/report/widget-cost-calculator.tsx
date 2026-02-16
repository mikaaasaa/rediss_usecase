"use client"

import { useState, useMemo, useCallback } from "react"
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from "recharts"
import { cn } from "@/lib/utils"
import { Calculator, DollarSign, TrendingUp, Users, Activity, Database, Server } from "lucide-react"

/* ── Slider with styled track ── */
function StyledSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  icon: Icon,
  description,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format: (v: number) => string
  icon: typeof Users
  description: string
}) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-[#d4af37]/10 shrink-0">
          <Icon className="h-4 w-4 text-[#d4af37]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-[#e2e8f0]">{label}</span>
            <span className="font-mono text-base font-bold text-[#d4af37] tabular-nums shrink-0">
              {format(value)}
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-0.5 leading-snug">{description}</p>
        </div>
      </div>
      <div className="relative pt-1 pb-1">
        <div className="relative h-2 rounded-full bg-[#1e293b] overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #b8972e, #d4af37)",
            }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label={label}
        />
        {/* Thumb indicator */}
        <div
          className="absolute top-1 h-2 w-3 -translate-x-1/2 pointer-events-none"
          style={{ left: `${pct}%` }}
        >
          <div className="w-3 h-3 rounded-full border-2 border-[#d4af37] bg-[#030712] shadow-[0_0_8px_rgba(212,175,55,0.4)] -mt-0.5" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] text-[#64748b]">{format(min)}</span>
        <span className="font-mono text-[10px] text-[#64748b]">{format(max)}</span>
      </div>
    </div>
  )
}

/* ── Custom donut tooltip ── */
function DonutTooltipContent({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { fill: string } }> }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="rounded-lg border border-[#1e293b] bg-[#0a1120] px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.payload.fill }} />
        <span className="text-xs text-[#e2e8f0]">{item.name}</span>
      </div>
      <p className="font-mono text-sm font-bold text-[#e2e8f0] mt-1">
        ${item.value.toLocaleString()}/mo
      </p>
    </div>
  )
}

/* ── Custom line tooltip ── */
function LineTooltipContent({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[#1e293b] bg-[#0a1120] px-3 py-2.5 shadow-xl min-w-[160px]">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748b] mb-1.5">
        Month {label}
      </p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 mb-0.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span className="text-xs text-[#94a3b8]">{entry.name}</span>
          </div>
          <span className="font-mono text-xs font-medium text-[#e2e8f0]">
            ${Math.abs(entry.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ── Custom legend ── */
function CustomLegend({ payload }: { payload?: Array<{ value: string; color: string }> }) {
  if (!payload) return null
  return (
    <div className="flex items-center justify-center gap-5 mt-2">
      {payload.map((entry) => (
        <div key={entry.value} className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-xs text-[#94a3b8]">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Main component ── */
export function WidgetCostCalculator({ className }: { className?: string }) {
  const [monthlyTraffic, setMonthlyTraffic] = useState(50000)
  const [dbCosts, setDbCosts] = useState(150)
  const [userGrowth, setUserGrowth] = useState(15)

  /* ── Derived cost model ── */
  const costs = useMemo(() => {
    // Redis cost: base $15 + scaling factor based on traffic
    const redisCostBase = 15
    const redisScaling = Math.floor(monthlyTraffic / 100000) * 20
    const redisCost = Math.max(redisCostBase, redisCostBase + redisScaling)

    // With Redis, DB costs drop 60-80% depending on traffic (cache offload)
    const cacheEfficiency = Math.min(0.80, 0.50 + (monthlyTraffic / 500000) * 0.30)
    const dbCostWithRedis = Math.round(dbCosts * (1 - cacheEfficiency))

    // Infrastructure overhead (monitoring, backups)
    const infraOverhead = Math.round(redisCost * 0.15)

    // Total with Redis
    const totalWithRedis = redisCost + dbCostWithRedis + infraOverhead

    // Total without Redis (DB scales more aggressively with traffic)
    const dbScalingPenalty = Math.floor(monthlyTraffic / 50000) * 25
    const totalWithoutRedis = dbCosts + dbScalingPenalty

    return {
      redisCost,
      dbCostWithRedis,
      infraOverhead,
      totalWithRedis,
      totalWithoutRedis,
      cacheEfficiency,
      monthlySavings: totalWithoutRedis - totalWithRedis,
    }
  }, [monthlyTraffic, dbCosts, userGrowth])

  /* ── Donut chart data ── */
  const donutData = useMemo(() => [
    { name: "Redis Instance", value: costs.redisCost, fill: "#d4af37" },
    { name: "Reduced DB Cost", value: costs.dbCostWithRedis, fill: "#3b82f6" },
    { name: "Infrastructure", value: costs.infraOverhead, fill: "#64748b" },
  ], [costs])

  /* ── ROI projection data (12 months) ── */
  const roiData = useMemo(() => {
    const months = []
    let cumulativeCostWithRedis = 0
    let cumulativeCostWithout = 0
    const initialRedisCost = 200 // one-time setup / migration cost

    for (let m = 1; m <= 12; m++) {
      // Traffic grows monthly
      const trafficMultiplier = Math.pow(1 + userGrowth / 100, m - 1)
      const currentTraffic = monthlyTraffic * trafficMultiplier

      // Without Redis: DB costs scale aggressively
      const dbScalePenalty = Math.floor(currentTraffic / 50000) * 25
      const monthCostWithout = dbCosts + dbScalePenalty

      // With Redis: costs grow moderately
      const redisScale = Math.floor(currentTraffic / 100000) * 20
      const redisMonthlyCost = Math.max(15, 15 + redisScale)
      const efficiency = Math.min(0.80, 0.50 + (currentTraffic / 500000) * 0.30)
      const reducedDb = Math.round(dbCosts * (1 - efficiency))
      const monthCostWith = redisMonthlyCost + reducedDb + Math.round(redisMonthlyCost * 0.15)

      cumulativeCostWithout += monthCostWithout
      cumulativeCostWithRedis += (m === 1 ? initialRedisCost : 0) + monthCostWith

      months.push({
        month: m,
        "Without Redis": cumulativeCostWithout,
        "With Redis": cumulativeCostWithRedis,
        "Net Savings": cumulativeCostWithout - cumulativeCostWithRedis,
      })
    }
    return months
  }, [monthlyTraffic, dbCosts, userGrowth])

  /* ── Find break-even month ── */
  const breakEvenMonth = useMemo(() => {
    const found = roiData.find((d) => d["Net Savings"] > 0)
    return found ? found.month : null
  }, [roiData])

  const totalAnnualSavings = roiData[roiData.length - 1]?.["Net Savings"] ?? 0

  const formatCurrency = useCallback((v: number) => `$${v.toLocaleString()}`, [])
  const formatTraffic = useCallback((v: number) => {
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
    if (v >= 1000) return `${(v / 1000).toFixed(0)}K`
    return v.toString()
  }, [])
  const formatPercent = useCallback((v: number) => `${v}%`, [])

  return (
    <div
      id="widget-cost-calculator"
      className={cn(
        "rounded-lg border border-[#1e293b] bg-[#0a1120] overflow-hidden",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1e293b] bg-[#0a1120]">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#d4af37]/10">
          <Calculator className="h-4.5 w-4.5 text-[#d4af37]" />
        </div>
        <div>
          <h4 className="text-base font-semibold text-[#e2e8f0]">
            Startup Cost-Benefit Calculator
          </h4>
          <p className="text-xs text-[#64748b]">
            Adjust parameters to model your Redis ROI
          </p>
        </div>
      </div>

      <div className="p-6">
        {/* Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StyledSlider
            label="Monthly Traffic"
            value={monthlyTraffic}
            min={10000}
            max={1000000}
            step={10000}
            onChange={setMonthlyTraffic}
            format={formatTraffic}
            icon={Users}
            description="Requests per month to your app"
          />
          <StyledSlider
            label="Database Costs"
            value={dbCosts}
            min={50}
            max={1000}
            step={10}
            onChange={setDbCosts}
            format={formatCurrency}
            icon={Database}
            description="Current monthly DB spend"
          />
          <StyledSlider
            label="Expected User Growth"
            value={userGrowth}
            min={0}
            max={50}
            step={1}
            onChange={setUserGrowth}
            format={formatPercent}
            icon={TrendingUp}
            description="Monthly growth rate"
          />
        </div>

        {/* Key metrics strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            {
              label: "Monthly Savings",
              value: formatCurrency(Math.max(0, costs.monthlySavings)),
              icon: DollarSign,
              positive: costs.monthlySavings > 0,
            },
            {
              label: "Cache Efficiency",
              value: `${Math.round(costs.cacheEfficiency * 100)}%`,
              icon: Activity,
              positive: true,
            },
            {
              label: "Break-Even",
              value: breakEvenMonth ? `Month ${breakEvenMonth}` : "Immediate",
              icon: TrendingUp,
              positive: true,
            },
            {
              label: "Annual Savings",
              value: formatCurrency(Math.max(0, totalAnnualSavings)),
              icon: Server,
              positive: totalAnnualSavings > 0,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#1e293b] bg-[#111827] px-4 py-3 transition-colors hover:border-[#d4af37]/20"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <item.icon className="h-3 w-3 text-[#64748b]" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748b]">
                  {item.label}
                </span>
              </div>
              <p
                className={cn(
                  "font-mono text-lg font-bold tabular-nums",
                  item.positive ? "text-[#10b981]" : "text-[#f59e0b]"
                )}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Donut chart */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-[#1e293b] bg-[#111827]/50 p-4">
              <h5 className="text-xs font-mono uppercase tracking-wider text-[#64748b] mb-3">
                Monthly Cost Breakdown (with Redis)
              </h5>
              <div className="relative">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                      animationBegin={0}
                      animationDuration={600}
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      content={<DonutTooltipContent />}
                      cursor={false}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748b]">
                    Total
                  </span>
                  <span className="font-mono text-xl font-bold text-[#e2e8f0]">
                    {formatCurrency(costs.totalWithRedis)}
                  </span>
                  <span className="text-[10px] text-[#64748b]">/month</span>
                </div>
              </div>
              {/* Legend */}
              <div className="flex flex-col gap-2 mt-2 px-2">
                {donutData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ background: item.fill }}
                      />
                      <span className="text-xs text-[#94a3b8]">{item.name}</span>
                    </div>
                    <span className="font-mono text-xs text-[#e2e8f0]">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROI line chart */}
          <div className="lg:col-span-3">
            <div className="rounded-lg border border-[#1e293b] bg-[#111827]/50 p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-mono uppercase tracking-wider text-[#64748b]">
                  12-Month Cumulative Cost Projection
                </h5>
                {breakEvenMonth && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#10b981]/10 border border-[#10b981]/20 px-2.5 py-0.5 text-[10px] font-mono text-[#10b981]">
                    ROI at month {breakEvenMonth}
                  </span>
                )}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart
                  data={roiData}
                  margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradWithout" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="gradWith" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
                    tickLine={false}
                    axisLine={{ stroke: "#1e293b" }}
                    tickFormatter={(v) => `${v}`}
                  />
                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    width={48}
                  />
                  <RechartsTooltip
                    content={<LineTooltipContent />}
                    cursor={{ stroke: "#d4af37", strokeWidth: 1, strokeDasharray: "4 4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Without Redis"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fill="url(#gradWithout)"
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: "#ef4444",
                      stroke: "#0a1120",
                      strokeWidth: 2,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="With Redis"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#gradWith)"
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: "#10b981",
                      stroke: "#0a1120",
                      strokeWidth: 2,
                    }}
                  />
                  <Legend content={<CustomLegend />} />
                </AreaChart>
              </ResponsiveContainer>

              {/* Savings summary bar */}
              <div className="mt-4 flex items-center justify-between rounded-md bg-[#10b981]/5 border border-[#10b981]/15 px-4 py-2.5">
                <span className="text-xs text-[#94a3b8]">
                  Projected 12-month savings
                </span>
                <span
                  className={cn(
                    "font-mono text-sm font-bold",
                    totalAnnualSavings > 0 ? "text-[#10b981]" : "text-[#f59e0b]"
                  )}
                >
                  {totalAnnualSavings > 0 ? "+" : ""}
                  {formatCurrency(totalAnnualSavings)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom insight */}
        <div className="mt-6 rounded-lg border border-[#d4af37]/15 bg-[#d4af37]/5 px-5 py-3.5">
          <p className="text-xs leading-relaxed text-[#94a3b8]">
            <span className="font-semibold text-[#d4af37]">How this works:</span>{" "}
            Redis offloads repeated reads from your database, reducing DB scaling needs. 
            The model assumes a managed Redis tier starting at $15/mo, 50-80% cache hit efficiency 
            (scaling with traffic), and a one-time $200 migration cost. As your traffic grows at{" "}
            <span className="font-mono text-[#e2e8f0]">{userGrowth}%/mo</span>, database costs 
            scale aggressively without caching, while Redis costs grow moderately.
          </p>
        </div>
      </div>
    </div>
  )
}
