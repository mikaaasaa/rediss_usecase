"use client"

import { useState, useMemo, useCallback, useEffect, useRef } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { cn } from "@/lib/utils"
import { Activity, Gauge, TrendingUp, AlertTriangle, CheckCircle2, Info } from "lucide-react"

/* ── Data generation helpers ── */

function generateTraditionalDbLatency(qps: number): number {
  // Models a realistic DB latency curve:
  // - Sub-500 QPS: ~8-15ms baseline
  // - 500-2000 QPS: gradual increase to ~40ms
  // - 2000-4000 QPS: steeper increase to ~120ms
  // - 4000+ QPS: exponential spike (connection pool exhaustion, lock contention)
  const base = 10
  if (qps <= 500) return base + qps * 0.008
  if (qps <= 2000) return base + 4 + Math.pow((qps - 500) / 40, 1.6)
  if (qps <= 4000) return base + 4 + Math.pow(1500 / 40, 1.6) + Math.pow((qps - 2000) / 18, 1.85)
  // Beyond 4000: severe degradation
  const at4000 = base + 4 + Math.pow(1500 / 40, 1.6) + Math.pow(2000 / 18, 1.85)
  return at4000 + Math.pow((qps - 4000) / 8, 2.1)
}

function generateRedisLatency(qps: number): number {
  // Redis stays remarkably flat: 0.3-2ms with very gradual increase
  return 0.3 + qps * 0.00015 + Math.pow(qps / 20000, 1.3) * 0.5
}

function buildChartData(maxQps: number) {
  const points = []
  const step = Math.max(50, Math.round(maxQps / 120))
  for (let qps = 0; qps <= maxQps; qps += step) {
    points.push({
      qps,
      traditional: Math.round(generateTraditionalDbLatency(qps) * 10) / 10,
      redis: Math.round(generateRedisLatency(qps) * 10) / 10,
    })
  }
  return points
}

function findTippingPoint(): number {
  // The QPS at which traditional DB latency exceeds 100ms
  for (let qps = 100; qps <= 10000; qps += 10) {
    if (generateTraditionalDbLatency(qps) > 100) return qps
  }
  return 5000
}

/* ── Custom Tooltip ── */

interface TooltipPayloadItem {
  name: string
  value: number
  color: string
  dataKey: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: number
}

function ChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null
  const tipping = findTippingPoint()
  const isAboveTipping = (label ?? 0) >= tipping

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-xl shadow-black/40">
      <p className="text-xs font-mono text-gold mb-2">
        {label?.toLocaleString()} QPS
      </p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-sm">
          <span className="flex items-center gap-2">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">
              {entry.dataKey === "traditional" ? "Traditional DB" : "Redis"}
            </span>
          </span>
          <span className="font-mono font-medium text-foreground">
            {entry.value.toFixed(1)}ms
          </span>
        </div>
      ))}
      {isAboveTipping && (
        <p className="text-xs text-warning mt-2 pt-2 border-t border-border flex items-center gap-1.5">
          <AlertTriangle className="h-3 w-3" />
          Above critical threshold
        </p>
      )}
    </div>
  )
}

/* ── Recommendation Engine ── */

interface Recommendation {
  level: "safe" | "caution" | "critical"
  title: string
  message: string
  color: string
  icon: typeof CheckCircle2
}

function getRecommendation(currentQps: number, growthPercent: number): Recommendation {
  const projectedQps = currentQps * (1 + growthPercent / 100)
  const currentLatency = generateTraditionalDbLatency(currentQps)
  const projectedLatency = generateTraditionalDbLatency(projectedQps)
  const tipping = findTippingPoint()

  if (projectedQps >= tipping || projectedLatency > 100) {
    return {
      level: "critical",
      title: "Redis Implementation Urgent",
      message: `At ${Math.round(projectedQps).toLocaleString()} projected QPS, your traditional database will experience ~${Math.round(projectedLatency)}ms latency. Redis would maintain <${generateRedisLatency(projectedQps).toFixed(1)}ms. Implement Redis now before performance degrades.`,
      color: "#ef4444",
      icon: AlertTriangle,
    }
  }

  if (currentQps >= tipping * 0.5 || currentLatency > 40) {
    return {
      level: "caution",
      title: "Plan Redis Adoption",
      message: `At ${currentQps.toLocaleString()} QPS (${currentLatency.toFixed(0)}ms latency), you're approaching the threshold. With ${growthPercent}% growth to ${Math.round(projectedQps).toLocaleString()} QPS, begin Redis planning within the next quarter.`,
      color: "#f59e0b",
      icon: Info,
    }
  }

  return {
    level: "safe",
    title: "Traditional DB Sufficient",
    message: `Your current load of ${currentQps.toLocaleString()} QPS (${currentLatency.toFixed(0)}ms latency) is well within traditional database capacity. Monitor as you approach ${Math.round(tipping * 0.5).toLocaleString()} QPS.`,
    color: "#10b981",
    icon: CheckCircle2,
  }
}

/* ── Slider Component ── */

interface SliderInputProps {
  label: string
  icon: typeof Activity
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  onChange: (v: number) => void
  formatValue?: (v: number) => string
}

function SliderInput({
  label,
  icon: Icon,
  value,
  min,
  max,
  step,
  suffix = "",
  onChange,
  formatValue,
}: SliderInputProps) {
  const displayValue = formatValue ? formatValue(value) : `${value.toLocaleString()}${suffix}`
  const percent = ((value - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon className="h-3.5 w-3.5 text-gold" />
          {label}
        </label>
        <span className="font-mono text-sm font-semibold text-foreground">{displayValue}</span>
      </div>
      <div className="relative">
        <div className="h-1.5 rounded-full bg-border overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${percent}%`,
              background: "linear-gradient(90deg, #d4af37, #f5d680)",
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
          className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-gold bg-card shadow-lg shadow-black/30 pointer-events-none transition-all duration-150"
          style={{ left: `calc(${percent}% - 8px)` }}
        />
      </div>
    </div>
  )
}

/* ── Animated Number ── */

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [displayed, setDisplayed] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const from = prevRef.current
    const to = value
    prevRef.current = value

    if (Math.abs(from - to) < 0.5) {
      setDisplayed(to)
      return
    }

    let startTime: number | null = null
    const duration = 300

    function step(ts: number) {
      if (!startTime) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setDisplayed(from + (to - from) * eased)
      if (progress < 1) requestAnimationFrame(step)
    }

    requestAnimationFrame(step)
  }, [value])

  return <>{decimals > 0 ? displayed.toFixed(decimals) : Math.round(displayed).toLocaleString()}</>
}

/* ── Main Component ── */

export function ScaleThresholdChart() {
  const [currentQps, setCurrentQps] = useState(1200)
  const [growthPercent, setGrowthPercent] = useState(80)
  const [showRedisLine, setShowRedisLine] = useState(false)
  const chartRef = useRef<HTMLDivElement>(null)

  // Scroll-triggered reveal for the Redis line
  useEffect(() => {
    const el = chartRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Add a slight delay so the user sees the traditional line first
          setTimeout(() => setShowRedisLine(true), 600)
          observer.unobserve(el)
        }
      },
      { threshold: 0.4 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const tippingPoint = useMemo(() => findTippingPoint(), [])
  const projectedQps = currentQps * (1 + growthPercent / 100)

  const maxQps = useMemo(() => {
    const neededMax = Math.max(projectedQps * 1.2, tippingPoint * 1.5, 6000)
    // Snap to nice round numbers
    if (neededMax <= 5000) return 5000
    if (neededMax <= 8000) return 8000
    if (neededMax <= 10000) return 10000
    return Math.ceil(neededMax / 2000) * 2000
  }, [projectedQps, tippingPoint])

  const chartData = useMemo(() => buildChartData(maxQps), [maxQps])

  const recommendation = useMemo(
    () => getRecommendation(currentQps, growthPercent),
    [currentQps, growthPercent]
  )

  const currentDbLatency = useMemo(
    () => generateTraditionalDbLatency(currentQps),
    [currentQps]
  )
  const currentRedisLatency = useMemo(
    () => generateRedisLatency(currentQps),
    [currentQps]
  )
  const projectedDbLatency = useMemo(
    () => generateTraditionalDbLatency(projectedQps),
    [projectedQps]
  )

  const handleQpsChange = useCallback((v: number) => setCurrentQps(v), [])
  const handleGrowthChange = useCallback((v: number) => setGrowthPercent(v), [])

  const RecIcon = recommendation.icon

  return (
    <div
      id="widget-scale-threshold"
      className="rounded-lg border border-border bg-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <Activity className="h-4 w-4 text-gold" />
        <div>
          <h4 className="text-sm font-semibold text-foreground">
            Scale Threshold Visualizer
          </h4>
          <p className="text-xs text-muted-foreground">
            Database latency vs. queries per second - the tipping point for Redis adoption
          </p>
        </div>
      </div>

      {/* Chart Area */}
      <div ref={chartRef} className="px-3 pt-4 pb-2 md:px-5">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />
            <XAxis
              dataKey="qps"
              tickFormatter={(v: number) =>
                v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(v)
              }
              stroke="#334155"
              tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
              axisLine={{ stroke: "#1e293b" }}
              label={{
                value: "Queries Per Second (QPS)",
                position: "insideBottom",
                offset: -2,
                style: { fill: "#64748b", fontSize: 11, fontFamily: "monospace" },
              }}
            />
            <YAxis
              stroke="#334155"
              tick={{ fill: "#64748b", fontSize: 11, fontFamily: "monospace" }}
              axisLine={{ stroke: "#1e293b" }}
              label={{
                value: "Latency (ms)",
                angle: -90,
                position: "insideLeft",
                offset: 10,
                style: { fill: "#64748b", fontSize: 11, fontFamily: "monospace" },
              }}
              domain={[0, "auto"]}
            />

            {/* Danger zone above 100ms */}
            <ReferenceArea
              y1={100}
              y2={chartData[chartData.length - 1]?.traditional ?? 500}
              fill="#ef4444"
              fillOpacity={0.04}
              ifOverflow="extendDomain"
            />

            {/* Caution zone 50-100ms */}
            <ReferenceArea
              y1={50}
              y2={100}
              fill="#f59e0b"
              fillOpacity={0.03}
              ifOverflow="extendDomain"
            />

            {/* Tipping point vertical line */}
            <ReferenceLine
              x={tippingPoint}
              stroke="#ef4444"
              strokeDasharray="6 4"
              strokeWidth={1.5}
              label={{
                value: `Tipping Point (~${(tippingPoint / 1000).toFixed(1)}k QPS)`,
                position: "top",
                fill: "#ef4444",
                fontSize: 10,
                fontFamily: "monospace",
              }}
            />

            {/* 100ms threshold horizontal line */}
            <ReferenceLine
              y={100}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1}
              strokeOpacity={0.5}
              label={{
                value: "100ms",
                position: "right",
                fill: "#ef444480",
                fontSize: 10,
                fontFamily: "monospace",
              }}
            />

            {/* Current QPS indicator */}
            <ReferenceLine
              x={currentQps}
              stroke="#d4af37"
              strokeDasharray="3 3"
              strokeWidth={1}
              strokeOpacity={0.6}
            />

            {/* Projected QPS indicator */}
            {projectedQps <= maxQps && projectedQps !== currentQps && (
              <ReferenceLine
                x={Math.round(projectedQps)}
                stroke="#d4af3780"
                strokeDasharray="2 4"
                strokeWidth={1}
              />
            )}

            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "#d4af3730", strokeWidth: 1 }}
            />

            <Legend
              verticalAlign="top"
              height={30}
              iconType="circle"
              iconSize={8}
              formatter={(value: string) => (
                <span style={{ color: "#94a3b8", fontSize: "12px", fontFamily: "monospace" }}>
                  {value === "traditional" ? "Traditional DB" : "Redis Cache"}
                </span>
              )}
            />

            {/* Traditional DB Line */}
            <Line
              type="monotone"
              dataKey="traditional"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 4,
                fill: "#ef4444",
                stroke: "#0a1120",
                strokeWidth: 2,
              }}
              animationDuration={1200}
              animationEasing="ease-out"
            />

            {/* Redis Line - appears on scroll */}
            <Line
              type="monotone"
              dataKey="redis"
              stroke="#10b981"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 4,
                fill: "#10b981",
                stroke: "#0a1120",
                strokeWidth: 2,
              }}
              animationDuration={800}
              animationBegin={showRedisLine ? 0 : 99999}
              strokeOpacity={showRedisLine ? 1 : 0}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Controls + Recommendation */}
      <div className="border-t border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-0">
          {/* Sliders Panel */}
          <div className="px-5 py-5 flex flex-col gap-5 border-b md:border-b-0 md:border-r border-border">
            <p className="font-mono text-[10px] tracking-widest uppercase text-gold/60">
              Configure your workload
            </p>
            <SliderInput
              label="Current QPS"
              icon={Gauge}
              value={currentQps}
              min={100}
              max={8000}
              step={100}
              onChange={handleQpsChange}
              formatValue={(v) => v.toLocaleString()}
            />
            <SliderInput
              label="Expected Growth"
              icon={TrendingUp}
              value={growthPercent}
              min={0}
              max={300}
              step={10}
              suffix="%"
              onChange={handleGrowthChange}
            />
            {/* Live metrics */}
            <div className="grid grid-cols-3 gap-2 mt-1">
              <div className="rounded-md bg-muted/50 px-3 py-2.5 text-center">
                <p className="font-mono text-base font-bold text-foreground">
                  <AnimatedNumber value={currentDbLatency} decimals={0} />
                  <span className="text-xs font-normal text-muted-foreground">ms</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">DB Latency</p>
              </div>
              <div className="rounded-md bg-muted/50 px-3 py-2.5 text-center">
                <p className="font-mono text-base font-bold text-success">
                  <AnimatedNumber value={currentRedisLatency} decimals={1} />
                  <span className="text-xs font-normal text-muted-foreground">ms</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Redis Latency</p>
              </div>
              <div className="rounded-md bg-muted/50 px-3 py-2.5 text-center">
                <p className="font-mono text-base font-bold text-gold">
                  <AnimatedNumber value={projectedQps} decimals={0} />
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Projected QPS</p>
              </div>
            </div>
          </div>

          {/* Recommendation Panel */}
          <div className="px-5 py-5 flex flex-col justify-center">
            <div
              className={cn(
                "rounded-lg border px-4 py-4 transition-all duration-500",
                recommendation.level === "critical"
                  ? "border-danger/30 bg-danger/5"
                  : recommendation.level === "caution"
                    ? "border-warning/30 bg-warning/5"
                    : "border-success/30 bg-success/5"
              )}
            >
              <div className="flex items-start gap-3">
                <RecIcon
                  className="h-4 w-4 mt-0.5 shrink-0"
                  style={{ color: recommendation.color }}
                />
                <div>
                  <p
                    className="text-sm font-semibold mb-1"
                    style={{ color: recommendation.color }}
                  >
                    {recommendation.title}
                  </p>
                  <p className="text-xs leading-relaxed text-secondary-foreground">
                    {recommendation.message}
                  </p>
                </div>
              </div>
            </div>

            {/* Projected latency comparison */}
            <div className="mt-4 flex items-center gap-3 px-1">
              <div className="flex-1 text-center">
                <p className="text-[10px] font-mono uppercase text-muted-foreground mb-1">
                  Projected DB
                </p>
                <p
                  className={cn(
                    "font-mono text-lg font-bold",
                    projectedDbLatency > 100
                      ? "text-danger"
                      : projectedDbLatency > 50
                        ? "text-warning"
                        : "text-foreground"
                  )}
                >
                  <AnimatedNumber value={projectedDbLatency} decimals={0} />
                  <span className="text-xs font-normal text-muted-foreground">ms</span>
                </p>
              </div>
              <div className="text-muted-foreground text-xs">vs</div>
              <div className="flex-1 text-center">
                <p className="text-[10px] font-mono uppercase text-muted-foreground mb-1">
                  Projected Redis
                </p>
                <p className="font-mono text-lg font-bold text-success">
                  <AnimatedNumber value={generateRedisLatency(projectedQps)} decimals={1} />
                  <span className="text-xs font-normal text-muted-foreground">ms</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
