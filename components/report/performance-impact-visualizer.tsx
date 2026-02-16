"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import {
  Monitor,
  Server,
  Database,
  Zap,
  ArrowRight,
  ArrowDown,
  TrendingDown,
  TrendingUp,
  Activity,
} from "lucide-react"

/* ─── Animated Counter ─── */
function useAnimatedValue(
  target: number,
  active: boolean,
  duration = 1400,
  delay = 0
) {
  const [value, setValue] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      setValue(0)
      return
    }

    let start: number | null = null
    const from = 0

    const step = (ts: number) => {
      if (start === null) start = ts
      const elapsed = ts - start - delay
      if (elapsed < 0) {
        rafRef.current = requestAnimationFrame(step)
        return
      }
      const t = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(from + (target - from) * eased)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step)
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, target, duration, delay])

  return value
}

/* ─── Animated data-flow dots (SVG) ─── */
function FlowDots({
  active,
  fast,
  color,
}: {
  active: boolean
  fast?: boolean
  color: string
}) {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      {active && (
        <>
          <circle r="3" fill={color} opacity="0.9">
            <animateMotion
              dur={fast ? "0.6s" : "1.6s"}
              repeatCount="indefinite"
              path="M 0,0 L 100,0"
              keyPoints="0;1"
              keyTimes="0;1"
              calcMode="linear"
            />
          </circle>
          <circle r="3" fill={color} opacity="0.5">
            <animateMotion
              dur={fast ? "0.6s" : "1.6s"}
              repeatCount="indefinite"
              path="M 0,0 L 100,0"
              keyPoints="0;1"
              keyTimes="0;1"
              calcMode="linear"
              begin={fast ? "0.3s" : "0.8s"}
            />
          </circle>
        </>
      )}
    </svg>
  )
}

/* ─── Architecture Node ─── */
function ArchNode({
  icon: Icon,
  label,
  sublabel,
  highlight,
  isRedis,
  visible,
}: {
  icon: React.ElementType
  label: string
  sublabel?: string
  highlight?: boolean
  isRedis?: boolean
  visible?: boolean
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center gap-2 transition-all duration-700",
        isRedis && !visible && "opacity-0 scale-75",
        isRedis && visible && "opacity-100 scale-100"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-xl border transition-all duration-700",
          highlight
            ? "border-[#d4af37]/60 bg-[#d4af37]/10 shadow-[0_0_24px_rgba(212,175,55,0.15)]"
            : "border-[#1e293b] bg-[#0a1120]",
          isRedis && "border-[#ef4444]/40 bg-[#ef4444]/8 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
        )}
      >
        <Icon
          className={cn(
            "w-7 h-7 md:w-8 md:h-8 transition-colors duration-700",
            highlight ? "text-[#d4af37]" : "text-[#64748b]",
            isRedis && "text-[#ef4444]"
          )}
        />
      </div>
      <span
        className={cn(
          "text-xs md:text-sm font-medium transition-colors duration-700 text-center",
          highlight ? "text-[#e2e8f0]" : "text-[#64748b]"
        )}
      >
        {label}
      </span>
      {sublabel && (
        <span className="text-[10px] md:text-xs text-[#64748b] -mt-1">
          {sublabel}
        </span>
      )}
    </div>
  )
}

/* ─── Connection Arrow ─── */
function ConnectionArrow({
  active,
  fast,
  vertical,
  className,
}: {
  active: boolean
  fast?: boolean
  vertical?: boolean
  className?: string
}) {
  const dotColor = fast ? "#10b981" : "#d4af37"

  if (vertical) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center h-10 md:h-12",
          className
        )}
      >
        <div className="w-px h-full bg-[#1e293b] relative overflow-hidden">
          {active && (
            <div
              className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: dotColor,
                animation: fast
                  ? "flowDown 0.6s linear infinite"
                  : "flowDown 1.6s linear infinite",
              }}
            />
          )}
        </div>
        <ArrowDown className="w-3 h-3 text-[#1e293b]" />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center w-12 md:w-16 lg:w-20",
        className
      )}
    >
      <div className="h-px w-full bg-[#1e293b] relative overflow-hidden">
        <FlowDots active={active} fast={fast} color={dotColor} />
      </div>
      <ArrowRight className="w-3 h-3 text-[#1e293b] absolute right-0" />
    </div>
  )
}

/* ─── Metric Display ─── */
function MetricDisplay({
  label,
  icon: Icon,
  value,
  unit,
  sentiment,
  trend,
  trendLabel,
  active,
}: {
  label: string
  icon: React.ElementType
  value: string
  unit: string
  sentiment: "good" | "bad" | "warning"
  trend?: "up" | "down"
  trendLabel?: string
  active: boolean
}) {
  const sentimentColors = {
    good: { text: "#10b981", bg: "rgba(16, 185, 129, 0.08)", border: "rgba(16, 185, 129, 0.2)" },
    bad: { text: "#ef4444", bg: "rgba(239, 68, 68, 0.08)", border: "rgba(239, 68, 68, 0.2)" },
    warning: { text: "#f59e0b", bg: "rgba(245, 158, 11, 0.08)", border: "rgba(245, 158, 11, 0.2)" },
  }

  const colors = sentimentColors[sentiment]
  const TrendIcon = trend === "up" ? TrendingUp : TrendingDown

  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 md:px-5 md:py-4 transition-all duration-700",
        active ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      )}
      style={{
        borderColor: colors.border,
        backgroundColor: colors.bg,
      }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className="w-3.5 h-3.5" style={{ color: colors.text }} />
        <span className="text-xs font-medium text-[#64748b] uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span
          className="font-mono text-2xl md:text-3xl font-bold tracking-tight transition-colors duration-700"
          style={{ color: colors.text }}
        >
          {value}
        </span>
        <span className="text-xs text-[#64748b]">{unit}</span>
      </div>
      {trendLabel && (
        <div className="flex items-center gap-1 mt-1.5">
          <TrendIcon className="w-3 h-3" style={{ color: colors.text }} />
          <span className="text-[10px] md:text-xs" style={{ color: colors.text }}>
            {trendLabel}
          </span>
        </div>
      )}
    </div>
  )
}

/* ─── Phase Label ─── */
function PhaseLabel({
  phase,
  active,
}: {
  phase: "before" | "after"
  active: boolean
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-1.5 border text-xs font-mono uppercase tracking-widest transition-all duration-500",
        active ? "opacity-100" : "opacity-0 translate-y-2",
        phase === "before"
          ? "border-[#f59e0b]/20 bg-[#f59e0b]/5 text-[#f59e0b]"
          : "border-[#10b981]/20 bg-[#10b981]/5 text-[#10b981]"
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          phase === "before" ? "bg-[#f59e0b]" : "bg-[#10b981]"
        )}
      />
      {phase === "before" ? "Traditional Architecture" : "Redis-Enhanced"}
    </div>
  )
}

/* ─── Main Component ─── */
export function PerformanceImpactVisualizer() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<"before" | "after">("before")
  const [isVisible, setIsVisible] = useState(false)

  // Observe visibility and scroll progress
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          visibilityObserver.unobserve(el)
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    )

    visibilityObserver.observe(el)
    return () => visibilityObserver.disconnect()
  }, [])

  // Progress observer for phase transition
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const progressObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          setPhase("after")
        }
      },
      { threshold: [0.55] }
    )

    progressObserver.observe(el)
    return () => progressObserver.disconnect()
  }, [])

  const isAfter = phase === "after"

  // Animated values
  const responseTime = useAnimatedValue(
    isAfter ? 8 : 340,
    isVisible,
    1200,
    isAfter ? 300 : 0
  )
  const throughput = useAnimatedValue(
    isAfter ? 125000 : 1200,
    isVisible,
    1400,
    isAfter ? 400 : 100
  )
  const dbLoad = useAnimatedValue(
    isAfter ? 15 : 87,
    isVisible,
    1200,
    isAfter ? 500 : 200
  )

  const handleToggle = useCallback(
    (newPhase: "before" | "after") => {
      setPhase(newPhase)
    },
    []
  )

  const formatNumber = (n: number, decimals = 0) => {
    if (n >= 1000) {
      return Math.round(n).toLocaleString()
    }
    return n.toFixed(decimals)
  }

  return (
    <div
      ref={containerRef}
      id="widget-performance-impact"
      className="relative rounded-xl border border-[#1e293b] bg-[#0a1120] overflow-hidden"
    >
      {/* Subtle background glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          background: isAfter
            ? "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(16,185,129,0.04) 0%, transparent 70%)"
            : "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(245,158,11,0.03) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 p-5 md:p-8">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-[#d4af37]/60 mb-1.5">
              Performance Impact
            </p>
            <h4 className="text-lg md:text-xl font-semibold text-[#e2e8f0]">
              {isAfter
                ? "With Redis Caching Layer"
                : "Traditional Architecture Bottleneck"}
            </h4>
          </div>

          {/* Toggle */}
          <div className="flex items-center rounded-lg border border-[#1e293b] bg-[#030712] p-1 gap-1">
            <button
              onClick={() => handleToggle("before")}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300 cursor-pointer",
                phase === "before"
                  ? "bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20"
                  : "text-[#64748b] hover:text-[#94a3b8] border border-transparent"
              )}
            >
              Before
            </button>
            <button
              onClick={() => handleToggle("after")}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300 cursor-pointer",
                phase === "after"
                  ? "bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20"
                  : "text-[#64748b] hover:text-[#94a3b8] border border-transparent"
              )}
            >
              After Redis
            </button>
          </div>
        </div>

        {/* Phase label */}
        <div className="flex justify-center mb-6">
          <PhaseLabel phase={phase} active={isVisible} />
        </div>

        {/* Architecture Diagram */}
        <div className="flex flex-col items-center gap-0 mb-8">
          {/* Desktop: horizontal layout */}
          <div className="hidden md:flex items-center justify-center gap-0 w-full">
            <ArchNode
              icon={Monitor}
              label="Client"
              sublabel={isAfter ? "Fast responses" : "Waiting..."}
              highlight
            />

            <ConnectionArrow active={isVisible} fast={isAfter} />

            <ArchNode
              icon={Server}
              label="Web Server"
              sublabel={isAfter ? "Cache-first" : "Every request to DB"}
              highlight
            />

            <ConnectionArrow active={isVisible} fast={isAfter} />

            {/* Redis node - only visible in "after" phase */}
            <div
              className={cn(
                "flex items-center transition-all duration-700 overflow-hidden",
                isAfter
                  ? "max-w-[200px] opacity-100 scale-100"
                  : "max-w-0 opacity-0 scale-75"
              )}
            >
              <ArchNode
                icon={Zap}
                label="Redis"
                sublabel="Sub-ms cache"
                isRedis
                visible={isAfter}
              />
              <ConnectionArrow active={isVisible && isAfter} fast />
            </div>

            <ArchNode
              icon={Database}
              label="Database"
              sublabel={isAfter ? "Reduced load" : "Overloaded"}
              highlight={!isAfter}
            />
          </div>

          {/* Mobile: vertical layout */}
          <div className="flex md:hidden flex-col items-center gap-0 w-full">
            <ArchNode
              icon={Monitor}
              label="Client"
              sublabel={isAfter ? "Fast responses" : "Waiting..."}
              highlight
            />

            <ConnectionArrow active={isVisible} fast={isAfter} vertical />

            <ArchNode
              icon={Server}
              label="Web Server"
              sublabel={isAfter ? "Cache-first" : "Every request to DB"}
              highlight
            />

            <ConnectionArrow active={isVisible} fast={isAfter} vertical />

            {/* Redis node - only visible in "after" phase */}
            <div
              className={cn(
                "flex flex-col items-center transition-all duration-700 overflow-hidden",
                isAfter
                  ? "max-h-40 opacity-100 scale-100"
                  : "max-h-0 opacity-0 scale-75"
              )}
            >
              <ArchNode
                icon={Zap}
                label="Redis"
                sublabel="Sub-ms cache"
                isRedis
                visible={isAfter}
              />
              <ConnectionArrow active={isVisible && isAfter} fast vertical />
            </div>

            <ArchNode
              icon={Database}
              label="Database"
              sublabel={isAfter ? "Reduced load" : "Overloaded"}
              highlight={!isAfter}
            />
          </div>

          {/* Cache hit/miss label */}
          {isAfter && (
            <div className="mt-4 flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <span className="text-[#10b981]">Cache Hit (~85%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#64748b]" />
                <span className="text-[#64748b]">Cache Miss (~15%)</span>
              </div>
            </div>
          )}
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <MetricDisplay
            label="Response Time"
            icon={Activity}
            value={
              isAfter
                ? `${formatNumber(responseTime, 0)}`
                : `${formatNumber(responseTime, 0)}`
            }
            unit={isAfter ? "ms avg" : "ms avg"}
            sentiment={isAfter ? "good" : "warning"}
            trend="down"
            trendLabel={isAfter ? "97% reduction from 340ms" : "High latency detected"}
            active={isVisible}
          />

          <MetricDisplay
            label="Throughput"
            icon={TrendingUp}
            value={formatNumber(throughput)}
            unit="req/s"
            sentiment={isAfter ? "good" : "bad"}
            trend="up"
            trendLabel={isAfter ? "104x increase" : "Bottleneck at 1.2K req/s"}
            active={isVisible}
          />

          <MetricDisplay
            label="Database Load"
            icon={Database}
            value={`${formatNumber(dbLoad, 0)}`}
            unit="% CPU"
            sentiment={isAfter ? "good" : "bad"}
            trend="down"
            trendLabel={isAfter ? "83% reduction" : "Nearing capacity"}
            active={isVisible}
          />
        </div>

        {/* Impact summary bar */}
        <div
          className={cn(
            "mt-6 rounded-lg border px-4 py-3 flex flex-col md:flex-row md:items-center gap-3 md:gap-6 transition-all duration-700",
            isAfter
              ? "border-[#10b981]/20 bg-[#10b981]/5"
              : "border-[#f59e0b]/20 bg-[#f59e0b]/5"
          )}
        >
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-2 h-2 rounded-full transition-colors duration-700",
                isAfter ? "bg-[#10b981] animate-pulse" : "bg-[#f59e0b] animate-pulse"
              )}
            />
            <span
              className={cn(
                "text-xs font-medium transition-colors duration-700",
                isAfter ? "text-[#10b981]" : "text-[#f59e0b]"
              )}
            >
              {isAfter ? "System Healthy" : "Performance Warning"}
            </span>
          </div>
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            {isAfter
              ? "Redis serves 85% of requests from cache in under 10ms. Database queries drop by 83%, allowing infrastructure to handle 100x traffic with headroom."
              : "Every request hits the primary database. At 1,200 req/s the database CPU pins at 87%, causing cascading latency spikes and timeout errors."}
          </p>
        </div>
      </div>

      {/* CSS for flow animations */}
      <style jsx>{`
        @keyframes flowDown {
          0% {
            top: 0;
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            top: 100%;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
