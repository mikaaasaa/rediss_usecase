"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Zap,
  Database,
  Server,
  Monitor,
  HardDrive,
} from "lucide-react"

/* ─── Types ─── */
type StrategyKey = "cache-aside" | "write-through" | "write-behind"

interface FlowStep {
  from: number
  to: number
  label: string
  color: string
  delay: number
}

interface Strategy {
  key: StrategyKey
  name: string
  subtitle: string
  pros: string[]
  cons: string[]
  latency: string
  consistency: string
  hitFlow: FlowStep[]
  missFlow: FlowStep[]
}

/* ─── Strategy Data ─── */
const strategies: Strategy[] = [
  {
    key: "cache-aside",
    name: "Cache-Aside",
    subtitle: "Lazy Loading / Read-Through",
    pros: [
      "Only requested data is cached, reducing memory waste",
      "Resilient to cache failures — falls back to DB",
      "Best for read-heavy workloads",
    ],
    cons: [
      "Cache miss incurs extra latency (3 round trips)",
      "Data can become stale without TTL management",
      "Application must manage cache population logic",
    ],
    latency: "~1ms hit / ~50-100ms miss",
    consistency: "Eventual — stale reads possible until TTL expires or explicit invalidation",
    hitFlow: [
      { from: 0, to: 1, label: "GET request", color: "#3b82f6", delay: 0 },
      { from: 1, to: 2, label: "Check cache", color: "#d4af37", delay: 600 },
      { from: 2, to: 1, label: "Cache HIT", color: "#10b981", delay: 1200 },
      { from: 1, to: 0, label: "Return data", color: "#10b981", delay: 1800 },
    ],
    missFlow: [
      { from: 0, to: 1, label: "GET request", color: "#3b82f6", delay: 0 },
      { from: 1, to: 2, label: "Check cache", color: "#d4af37", delay: 600 },
      { from: 2, to: 1, label: "Cache MISS", color: "#ef4444", delay: 1200 },
      { from: 1, to: 3, label: "Query DB", color: "#3b82f6", delay: 1800 },
      { from: 3, to: 1, label: "Return data", color: "#10b981", delay: 2400 },
      { from: 1, to: 2, label: "Populate cache", color: "#d4af37", delay: 3000 },
      { from: 1, to: 0, label: "Return data", color: "#10b981", delay: 3600 },
    ],
  },
  {
    key: "write-through",
    name: "Write-Through",
    subtitle: "Synchronous Write",
    pros: [
      "Cache is always consistent with database",
      "Simplifies read logic — cache always has latest data",
      "No stale data risk",
    ],
    cons: [
      "Higher write latency (writes to both cache and DB)",
      "Caches data that may never be read",
      "Write-heavy workloads can bottleneck",
    ],
    latency: "~1ms read / ~20-50ms write",
    consistency: "Strong — cache and DB are always in sync",
    hitFlow: [
      { from: 0, to: 1, label: "WRITE request", color: "#f59e0b", delay: 0 },
      { from: 1, to: 2, label: "Update cache", color: "#d4af37", delay: 600 },
      { from: 1, to: 3, label: "Update DB", color: "#3b82f6", delay: 600 },
      { from: 3, to: 1, label: "DB confirm", color: "#10b981", delay: 1400 },
      { from: 2, to: 1, label: "Cache confirm", color: "#10b981", delay: 1200 },
      { from: 1, to: 0, label: "Acknowledge", color: "#10b981", delay: 2000 },
    ],
    missFlow: [
      { from: 0, to: 1, label: "READ request", color: "#3b82f6", delay: 0 },
      { from: 1, to: 2, label: "Read cache", color: "#d4af37", delay: 600 },
      { from: 2, to: 1, label: "Cache HIT", color: "#10b981", delay: 1200 },
      { from: 1, to: 0, label: "Return data", color: "#10b981", delay: 1800 },
    ],
  },
  {
    key: "write-behind",
    name: "Write-Behind",
    subtitle: "Asynchronous Write-Back",
    pros: [
      "Fastest write performance — DB write is async",
      "Reduces database load with batched writes",
      "Ideal for high write-throughput scenarios",
    ],
    cons: [
      "Risk of data loss if cache fails before DB write",
      "Complex implementation with queue management",
      "Temporary inconsistency between cache and DB",
    ],
    latency: "~1ms write (async DB flush)",
    consistency: "Eventual — DB lags behind cache until async flush completes",
    hitFlow: [
      { from: 0, to: 1, label: "WRITE request", color: "#f59e0b", delay: 0 },
      { from: 1, to: 2, label: "Update cache", color: "#d4af37", delay: 600 },
      { from: 2, to: 1, label: "Cache confirm", color: "#10b981", delay: 1100 },
      { from: 1, to: 0, label: "Acknowledge", color: "#10b981", delay: 1600 },
      { from: 2, to: 3, label: "Async flush", color: "#8b5cf6", delay: 2200 },
      { from: 3, to: 2, label: "DB confirm", color: "#10b981", delay: 3000 },
    ],
    missFlow: [
      { from: 0, to: 1, label: "READ request", color: "#3b82f6", delay: 0 },
      { from: 1, to: 2, label: "Read cache", color: "#d4af37", delay: 600 },
      { from: 2, to: 1, label: "Cache HIT", color: "#10b981", delay: 1200 },
      { from: 1, to: 0, label: "Return data", color: "#10b981", delay: 1800 },
    ],
  },
]

const nodes = [
  { id: 0, label: "Client", icon: Monitor, color: "#3b82f6" },
  { id: 1, label: "Application", icon: Server, color: "#d4af37" },
  { id: 2, label: "Redis", icon: Database, color: "#ef4444" },
  { id: 3, label: "Database", icon: HardDrive, color: "#10b981" },
]

/* ─── Animated Particle ─── */
function FlowParticle({
  fromX,
  fromY,
  toX,
  toY,
  color,
  label,
  active,
  isMobile,
}: {
  fromX: number
  fromY: number
  toX: number
  toY: number
  color: string
  label: string
  active: boolean
  isMobile: boolean
}) {
  const particleRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      setProgress(0)
      setVisible(false)
      return
    }

    setVisible(true)
    const startTime = performance.now()
    const duration = 500

    const animate = (now: number) => {
      const elapsed = now - startTime
      const t = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3)
      setProgress(eased)
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate)
      }
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [active])

  if (!visible) return null

  const currentX = fromX + (toX - fromX) * progress
  const currentY = fromY + (toY - fromY) * progress

  const midX = (fromX + toX) / 2
  const midY = (fromY + toY) / 2

  const labelFontSize = isMobile ? 9 : 11

  return (
    <>
      {/* Connection line */}
      <line
        x1={fromX}
        y1={fromY}
        x2={fromX + (toX - fromX) * progress}
        y2={fromY + (toY - fromY) * progress}
        stroke={color}
        strokeWidth={isMobile ? 1.5 : 2}
        strokeOpacity={0.4}
        strokeDasharray="4 4"
      />
      {/* Particle */}
      <circle
        cx={currentX}
        cy={currentY}
        r={isMobile ? 4 : 5}
        fill={color}
        opacity={progress < 1 ? 1 : 0.6}
      >
        {progress < 1 && (
          <animate
            attributeName="r"
            values={isMobile ? "4;6;4" : "5;8;5"}
            dur="0.6s"
            repeatCount="indefinite"
          />
        )}
      </circle>
      {/* Glow */}
      <circle
        cx={currentX}
        cy={currentY}
        r={isMobile ? 8 : 12}
        fill={color}
        opacity={progress < 1 ? 0.15 : 0}
      />
      {/* Label at midpoint */}
      {progress > 0.3 && (
        <g opacity={Math.min((progress - 0.3) / 0.3, 1)}>
          <rect
            x={midX - (label.length * (labelFontSize * 0.32))}
            y={midY - (isMobile ? 16 : 20)}
            width={label.length * (labelFontSize * 0.64) + (isMobile ? 6 : 8)}
            height={isMobile ? 16 : 18}
            rx={4}
            fill="rgba(3, 7, 18, 0.9)"
            stroke={color}
            strokeWidth={0.5}
            strokeOpacity={0.5}
          />
          <text
            x={midX + (isMobile ? 3 : 4) - (label.length * (labelFontSize * 0.32)) + (label.length * (labelFontSize * 0.64) + (isMobile ? 6 : 8)) / 2}
            y={midY - (isMobile ? 5 : 7)}
            fill={color}
            fontSize={labelFontSize}
            fontFamily="var(--font-mono), monospace"
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      )}
    </>
  )
}

/* ─── Flow Diagram ─── */
function FlowDiagram({
  steps,
  scenarioLabel,
  isPlaying,
  activeStep,
}: {
  steps: FlowStep[]
  scenarioLabel: string
  isPlaying: boolean
  activeStep: number
}) {
  const [isMobile, setIsMobile] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640)
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  const width = isMobile ? 340 : 600
  const height = isMobile ? 120 : 160
  const padding = isMobile ? 20 : 40
  const nodeSpacing = (width - padding * 2) / (nodes.length - 1)

  const nodePositions = nodes.map((_, i) => ({
    x: padding + i * nodeSpacing,
    y: height / 2,
  }))

  return (
    <div ref={containerRef} className="relative">
      {/* Scenario label */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="inline-block w-2 h-2 rounded-full"
          style={{
            backgroundColor: scenarioLabel.includes("HIT") || scenarioLabel.includes("Write")
              ? "#10b981"
              : "#ef4444",
          }}
        />
        <span className="font-mono text-xs tracking-wider uppercase text-muted-foreground">
          {scenarioLabel}
        </span>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          style={{ minWidth: isMobile ? 320 : 560, maxHeight: isMobile ? 130 : 170 }}
        >
          <defs>
            {nodes.map((node) => (
              <radialGradient key={node.id} id={`glow-${node.id}`}>
                <stop offset="0%" stopColor={node.color} stopOpacity={0.2} />
                <stop offset="100%" stopColor={node.color} stopOpacity={0} />
              </radialGradient>
            ))}
          </defs>

          {/* Background connections */}
          {nodes.slice(0, -1).map((_, i) => (
            <line
              key={i}
              x1={nodePositions[i].x}
              y1={nodePositions[i].y}
              x2={nodePositions[i + 1].x}
              y2={nodePositions[i + 1].y}
              stroke="#1e293b"
              strokeWidth={1}
              strokeDasharray="6 6"
            />
          ))}

          {/* Animated particles for each step */}
          {steps.map((step, idx) => (
            <FlowParticle
              key={`${step.from}-${step.to}-${idx}`}
              fromX={nodePositions[step.from].x}
              fromY={nodePositions[step.from].y}
              toX={nodePositions[step.to].x}
              toY={nodePositions[step.to].y}
              color={step.color}
              label={step.label}
              active={isPlaying && activeStep >= idx}
              isMobile={isMobile}
            />
          ))}

          {/* Nodes */}
          {nodes.map((node, i) => {
            const pos = nodePositions[i]
            const isActive =
              isPlaying &&
              steps.slice(0, activeStep + 1).some(
                (s) => s.from === node.id || s.to === node.id
              )
            const nodeSize = isMobile ? 16 : 22
            return (
              <g key={node.id}>
                {/* Glow */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isMobile ? 24 : 32}
                  fill={`url(#glow-${node.id})`}
                  opacity={isActive ? 1 : 0.3}
                  style={{ transition: "opacity 0.3s" }}
                />
                {/* Node circle */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={nodeSize}
                  fill="#0a1120"
                  stroke={node.color}
                  strokeWidth={isActive ? 2 : 1}
                  strokeOpacity={isActive ? 1 : 0.4}
                  style={{ transition: "stroke-width 0.3s, stroke-opacity 0.3s" }}
                />
                {/* Icon placeholder - simple text abbreviation */}
                <text
                  x={pos.x}
                  y={pos.y + (isMobile ? 3 : 4)}
                  fill={node.color}
                  fontSize={isMobile ? 9 : 11}
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                  opacity={isActive ? 1 : 0.5}
                  style={{ transition: "opacity 0.3s" }}
                >
                  {node.label.charAt(0)}
                </text>
                {/* Label */}
                <text
                  x={pos.x}
                  y={pos.y + nodeSize + (isMobile ? 12 : 16)}
                  fill="#e2e8f0"
                  fontSize={isMobile ? 9 : 11}
                  fontFamily="var(--font-sans), sans-serif"
                  textAnchor="middle"
                  opacity={isActive ? 1 : 0.45}
                  style={{ transition: "opacity 0.3s" }}
                >
                  {node.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-1.5 mt-3">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              backgroundColor:
                activeStep >= idx
                  ? step.color
                  : "rgba(30, 41, 59, 0.6)",
              opacity: activeStep >= idx ? 1 : 0.4,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/* ─── Main Component ─── */
export function CachingStrategyComparison() {
  const [activeStrategy, setActiveStrategy] = useState<StrategyKey>("cache-aside")
  const [activeScenario, setActiveScenario] = useState<"primary" | "secondary">("primary")
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeStep, setActiveStep] = useState(-1)
  const timeoutRefs = useRef<NodeJS.Timeout[]>([])

  const strategy = strategies.find((s) => s.key === activeStrategy)!

  const clearTimeouts = useCallback(() => {
    timeoutRefs.current.forEach(clearTimeout)
    timeoutRefs.current = []
  }, [])

  const playAnimation = useCallback(() => {
    clearTimeouts()
    setIsPlaying(true)
    setActiveStep(-1)

    const flow =
      activeScenario === "primary" ? strategy.hitFlow : strategy.missFlow

    flow.forEach((step, idx) => {
      const id = setTimeout(() => {
        setActiveStep(idx)
      }, step.delay + 200)
      timeoutRefs.current.push(id)
    })

    const lastDelay = flow[flow.length - 1].delay
    const resetId = setTimeout(() => {
      setIsPlaying(false)
      setActiveStep(-1)
    }, lastDelay + 1500)
    timeoutRefs.current.push(resetId)
  }, [strategy, activeScenario, clearTimeouts])

  // Auto-play on strategy or scenario change
  useEffect(() => {
    const id = setTimeout(playAnimation, 300)
    return () => {
      clearTimeout(id)
      clearTimeouts()
    }
  }, [activeStrategy, activeScenario, playAnimation, clearTimeouts])

  // Clean up on unmount
  useEffect(() => {
    return () => clearTimeouts()
  }, [clearTimeouts])

  const primaryLabel =
    activeStrategy === "cache-aside"
      ? "Cache HIT Flow"
      : activeStrategy === "write-through"
        ? "Write Flow (Sync)"
        : "Write Flow (Async)"

  const secondaryLabel =
    activeStrategy === "cache-aside"
      ? "Cache MISS Flow"
      : activeStrategy === "write-through"
        ? "Read Flow (Always HIT)"
        : "Read Flow (Always HIT)"

  const currentFlow =
    activeScenario === "primary" ? strategy.hitFlow : strategy.missFlow

  return (
    <div
      id="widget-caching-strategies"
      className="rounded-lg border border-border bg-card overflow-hidden"
    >
      {/* Tab Header */}
      <div className="border-b border-border bg-surface-elevated/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4">
          <div>
            <p className="font-mono text-xs tracking-wider uppercase text-gold/60 mb-1">
              Interactive Comparison
            </p>
            <h4 className="text-lg font-semibold text-foreground">
              Caching Strategy Patterns
            </h4>
          </div>
          <div className="flex gap-1 bg-background/50 rounded-lg p-1 border border-border/50">
            {strategies.map((s) => (
              <button
                key={s.key}
                onClick={() => {
                  setActiveStrategy(s.key)
                  setActiveScenario("primary")
                }}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all cursor-pointer",
                  activeStrategy === s.key
                    ? "bg-gold/15 text-gold border border-gold/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-elevated/80 border border-transparent"
                )}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5 md:p-6">
        {/* Strategy subtitle */}
        <div className="flex items-center gap-2 mb-5">
          <Zap className="h-4 w-4 text-gold" />
          <span className="text-sm text-muted-foreground">
            {strategy.subtitle}
          </span>
        </div>

        {/* Flow Scenario Tabs */}
        <div className="flex items-center gap-2 mb-5">
          <button
            onClick={() => setActiveScenario("primary")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all cursor-pointer",
              activeScenario === "primary"
                ? "bg-gold/10 text-gold border border-gold/25"
                : "text-muted-foreground hover:text-foreground border border-border/50 hover:border-border"
            )}
          >
            {primaryLabel}
          </button>
          <button
            onClick={() => setActiveScenario("secondary")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all cursor-pointer",
              activeScenario === "secondary"
                ? "bg-gold/10 text-gold border border-gold/25"
                : "text-muted-foreground hover:text-foreground border border-border/50 hover:border-border"
            )}
          >
            {secondaryLabel}
          </button>
          <button
            onClick={playAnimation}
            disabled={isPlaying}
            className={cn(
              "ml-auto px-3 py-1.5 rounded-md text-xs font-mono tracking-wide transition-all cursor-pointer",
              isPlaying
                ? "bg-surface-elevated text-muted-foreground cursor-not-allowed"
                : "bg-gold/10 text-gold border border-gold/25 hover:bg-gold/20"
            )}
          >
            {isPlaying ? "Playing..." : "Replay"}
          </button>
        </div>

        {/* Diagram */}
        <div className="rounded-lg border border-border/50 bg-background/40 p-4 mb-6">
          <FlowDiagram
            steps={currentFlow}
            scenarioLabel={
              activeScenario === "primary" ? primaryLabel : secondaryLabel
            }
            isPlaying={isPlaying}
            activeStep={activeStep}
          />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pros */}
          <div className="rounded-lg border border-border/50 bg-background/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="text-sm font-semibold text-foreground">
                Advantages
              </span>
            </div>
            <ul className="flex flex-col gap-2">
              {strategy.pros.map((pro, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-secondary-foreground leading-relaxed"
                >
                  <ArrowRight className="h-3 w-3 mt-1.5 shrink-0 text-success/60" />
                  {pro}
                </li>
              ))}
            </ul>
          </div>

          {/* Cons */}
          <div className="rounded-lg border border-border/50 bg-background/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="h-4 w-4 text-danger" />
              <span className="text-sm font-semibold text-foreground">
                Tradeoffs
              </span>
            </div>
            <ul className="flex flex-col gap-2">
              {strategy.cons.map((con, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-secondary-foreground leading-relaxed"
                >
                  <ArrowRight className="h-3 w-3 mt-1.5 shrink-0 text-danger/60" />
                  {con}
                </li>
              ))}
            </ul>
          </div>

          {/* Latency */}
          <div className="rounded-lg border border-border/50 bg-background/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-gold" />
              <span className="text-sm font-semibold text-foreground">
                Latency Impact
              </span>
            </div>
            <p className="font-mono text-sm text-gold">{strategy.latency}</p>
          </div>

          {/* Consistency */}
          <div className="rounded-lg border border-border/50 bg-background/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-chart-2" />
              <span className="text-sm font-semibold text-foreground">
                Data Consistency
              </span>
            </div>
            <p className="text-sm text-secondary-foreground leading-relaxed">
              {strategy.consistency}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
