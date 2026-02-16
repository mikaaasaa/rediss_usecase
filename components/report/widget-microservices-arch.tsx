"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import {
  Database,
  Server,
  ArrowRight,
  Check,
  X,
  Info,
  Layers,
  Shield,
  Zap,
  DollarSign,
  Network,
} from "lucide-react"

/* ─── Types ─── */
type ArchPattern = "shared" | "dedicated"

interface ServiceNode {
  id: string
  label: string
  icon: "api" | "auth" | "analytics" | "payments"
  x: number
  y: number
}

interface RedisNode {
  id: string
  label: string
  x: number
  y: number
}

interface DataFlow {
  from: string
  to: string
  label?: string
}

interface PatternConfig {
  title: string
  subtitle: string
  services: ServiceNode[]
  redisNodes: RedisNode[]
  flows: DataFlow[]
  pros: string[]
  cons: string[]
}

/* ─── Pattern Definitions ─── */
const SHARED_CONFIG: PatternConfig = {
  title: "Shared Redis",
  subtitle: "Single cluster, multiple services",
  services: [
    { id: "api", label: "API Gateway", icon: "api", x: 80, y: 70 },
    { id: "auth", label: "Auth Service", icon: "auth", x: 80, y: 180 },
    { id: "analytics", label: "Analytics", icon: "analytics", x: 80, y: 290 },
    { id: "payments", label: "Payments", icon: "payments", x: 80, y: 400 },
  ],
  redisNodes: [{ id: "redis-shared", label: "Redis Cluster", x: 460, y: 220 }],
  flows: [
    { from: "api", to: "redis-shared", label: "cache" },
    { from: "auth", to: "redis-shared", label: "sessions" },
    { from: "analytics", to: "redis-shared", label: "counters" },
    { from: "payments", to: "redis-shared", label: "locks" },
  ],
  pros: [
    "Lower infrastructure cost",
    "Simpler operational overhead",
    "Easier monitoring setup",
    "Shared data access across services",
  ],
  cons: [
    "Risk of noisy neighbor issues",
    "Key namespace collisions",
    "Single point of contention",
    "Scaling limits all services equally",
  ],
}

const DEDICATED_CONFIG: PatternConfig = {
  title: "Dedicated Redis",
  subtitle: "Per-service isolation",
  services: [
    { id: "api", label: "API Gateway", icon: "api", x: 80, y: 50 },
    { id: "auth", label: "Auth Service", icon: "auth", x: 80, y: 165 },
    { id: "analytics", label: "Analytics", icon: "analytics", x: 80, y: 280 },
    { id: "payments", label: "Payments", icon: "payments", x: 80, y: 395 },
  ],
  redisNodes: [
    { id: "redis-api", label: "Redis (Cache)", x: 420, y: 50 },
    { id: "redis-auth", label: "Redis (Sessions)", x: 420, y: 165 },
    { id: "redis-analytics", label: "Redis (Counters)", x: 420, y: 280 },
    { id: "redis-payments", label: "Redis (Locks)", x: 420, y: 395 },
  ],
  flows: [
    { from: "api", to: "redis-api", label: "cache" },
    { from: "auth", to: "redis-auth", label: "sessions" },
    { from: "analytics", to: "redis-analytics", label: "counters" },
    { from: "payments", to: "redis-payments", label: "locks" },
  ],
  pros: [
    "Full workload isolation",
    "Independent scaling per service",
    "No noisy neighbor issues",
    "Fault isolation between services",
  ],
  cons: [
    "Higher infrastructure cost",
    "More complex operations",
    "Harder cross-service data sharing",
    "More monitoring overhead",
  ],
}

/* ─── Service icon colors ─── */
const SERVICE_COLORS: Record<string, string> = {
  api: "#3b82f6",
  auth: "#10b981",
  analytics: "#f59e0b",
  payments: "#ef4444",
}

/* ─── Animated SVG Flow Line ─── */
function FlowLine({
  x1,
  y1,
  x2,
  y2,
  color,
  delay,
  visible,
  label,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  delay: number
  visible: boolean
  label?: string
}) {
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2
  const pathId = `flow-${x1}-${y1}-${x2}-${y2}`

  return (
    <g
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity 0.5s ease ${delay}ms`,
      }}
    >
      {/* Line */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1.5}
        strokeOpacity={0.3}
      />
      {/* Animated dot */}
      <circle r="3" fill={color} opacity={0.9}>
        <animateMotion
          dur="2.5s"
          repeatCount="indefinite"
          begin={`${delay / 1000}s`}
        >
          <mpath href={`#${pathId}`} />
        </animateMotion>
      </circle>
      <path
        id={pathId}
        d={`M${x1},${y1} L${x2},${y2}`}
        fill="none"
        stroke="none"
      />
      {/* Label */}
      {label && (
        <text
          x={midX}
          y={midY - 8}
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontFamily="'Geist Mono', monospace"
        >
          {label}
        </text>
      )}
    </g>
  )
}

/* ─── Service Node ─── */
function ServiceNodeEl({
  node,
  onHover,
  onLeave,
  isHovered,
}: {
  node: ServiceNode
  onHover: (id: string) => void
  onLeave: () => void
  isHovered: boolean
}) {
  const color = SERVICE_COLORS[node.icon] || "#d4af37"

  return (
    <g
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={onLeave}
      style={{ cursor: "pointer" }}
    >
      {/* Glow */}
      {isHovered && (
        <rect
          x={node.x - 4}
          y={node.y - 4}
          width={168}
          height={58}
          rx={12}
          fill={color}
          opacity={0.08}
          style={{ transition: "opacity 0.3s ease" }}
        />
      )}
      {/* Card */}
      <rect
        x={node.x}
        y={node.y}
        width={160}
        height={50}
        rx={8}
        fill="#0a1120"
        stroke={isHovered ? color : "#1e293b"}
        strokeWidth={isHovered ? 1.5 : 1}
        style={{ transition: "stroke 0.3s ease, stroke-width 0.3s ease" }}
      />
      {/* Icon circle */}
      <circle
        cx={node.x + 24}
        cy={node.y + 25}
        r={12}
        fill={color}
        opacity={0.15}
      />
      <circle cx={node.x + 24} cy={node.y + 25} r={4} fill={color} />
      {/* Label */}
      <text
        x={node.x + 46}
        y={node.y + 22}
        fill="#e2e8f0"
        fontSize="12"
        fontWeight="600"
        fontFamily="'Inter', sans-serif"
      >
        {node.label}
      </text>
      <text
        x={node.x + 46}
        y={node.y + 37}
        fill="#64748b"
        fontSize="10"
        fontFamily="'Geist Mono', monospace"
      >
        {node.icon === "api"
          ? "microservice"
          : node.icon === "auth"
            ? "microservice"
            : node.icon === "analytics"
              ? "microservice"
              : "microservice"}
      </text>
    </g>
  )
}

/* ─── Redis Node ─── */
function RedisNodeEl({
  node,
  onHover,
  onLeave,
  isHovered,
  isSingle,
}: {
  node: RedisNode
  onHover: (id: string) => void
  onLeave: () => void
  isHovered: boolean
  isSingle: boolean
}) {
  const w = isSingle ? 180 : 160
  const h = isSingle ? 110 : 50

  return (
    <g
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={onLeave}
      style={{ cursor: "pointer" }}
    >
      {/* Outer glow */}
      {isHovered && (
        <rect
          x={node.x - 4}
          y={node.y - 4}
          width={w + 8}
          height={h + 8}
          rx={14}
          fill="#d4af37"
          opacity={0.08}
          style={{ transition: "opacity 0.3s ease" }}
        />
      )}
      {/* Card */}
      <rect
        x={node.x}
        y={node.y}
        width={w}
        height={h}
        rx={10}
        fill="#111827"
        stroke={isHovered ? "#d4af37" : "#1e293b"}
        strokeWidth={isHovered ? 1.5 : 1}
        style={{ transition: "stroke 0.3s ease, stroke-width 0.3s ease" }}
      />
      {/* Redis icon */}
      <rect
        x={node.x + (w / 2 - 12)}
        y={node.y + (isSingle ? 18 : 8)}
        width={24}
        height={16}
        rx={3}
        fill="#d4af37"
        opacity={0.2}
      />
      <text
        x={node.x + w / 2}
        y={node.y + (isSingle ? 30 : 21)}
        textAnchor="middle"
        fill="#d4af37"
        fontSize="9"
        fontWeight="700"
        fontFamily="'Geist Mono', monospace"
      >
        R
      </text>
      {/* Label */}
      <text
        x={node.x + w / 2}
        y={node.y + (isSingle ? 56 : 42)}
        textAnchor="middle"
        fill="#e2e8f0"
        fontSize="12"
        fontWeight="600"
        fontFamily="'Inter', sans-serif"
      >
        {node.label}
      </text>
      {isSingle && (
        <text
          x={node.x + w / 2}
          y={node.y + 76}
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontFamily="'Geist Mono', monospace"
        >
          All service data
        </text>
      )}
      {isSingle && (
        <text
          x={node.x + w / 2}
          y={node.y + 92}
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontFamily="'Geist Mono', monospace"
        >
          in one cluster
        </text>
      )}
    </g>
  )
}

/* ─── Pros / Cons List ─── */
function ProConList({
  items,
  type,
}: {
  items: string[]
  type: "pro" | "con"
}) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
          {type === "pro" ? (
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
          ) : (
            <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
          )}
          <span className="text-secondary-foreground">{item}</span>
        </li>
      ))}
    </ul>
  )
}

/* ─── Comparison Row ─── */
function ComparisonRow({
  icon,
  label,
  shared,
  dedicated,
}: {
  icon: React.ReactNode
  label: string
  shared: string
  dedicated: string
}) {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-surface-elevated/60">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-secondary-foreground text-center">{shared}</span>
      <span className="text-secondary-foreground text-center">{dedicated}</span>
    </div>
  )
}

/* ─── Tooltip component ─── */
function NodeTooltip({
  nodeId,
  position,
  visible,
  containerRef,
}: {
  nodeId: string | null
  position: { x: number; y: number }
  visible: boolean
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const tooltipData: Record<string, { title: string; desc: string }> = {
    api: {
      title: "API Gateway",
      desc: "Routes requests and caches frequent responses. Uses Redis for response caching with TTL-based expiration.",
    },
    auth: {
      title: "Auth Service",
      desc: "Manages user sessions and tokens. Stores session data in Redis for sub-millisecond auth validation.",
    },
    analytics: {
      title: "Analytics Service",
      desc: "Tracks real-time metrics using Redis hash increments. Sorted sets power ranking and aggregation queries.",
    },
    payments: {
      title: "Payments Service",
      desc: "Uses Redis distributed locks for transaction safety and rate limiting for payment API calls.",
    },
    "redis-shared": {
      title: "Shared Redis Cluster",
      desc: "Single Redis cluster serving all microservices. Namespace prefixes (e.g., auth:, api:) prevent key collisions.",
    },
    "redis-api": {
      title: "Redis (Cache)",
      desc: "Dedicated instance for API response caching. Can scale independently based on API traffic.",
    },
    "redis-auth": {
      title: "Redis (Sessions)",
      desc: "Isolated session store with persistence enabled. Authentication failures don't impact other services.",
    },
    "redis-analytics": {
      title: "Redis (Counters)",
      desc: "Optimized for high-write throughput with minimal persistence. Can use aggressive eviction policies.",
    },
    "redis-payments": {
      title: "Redis (Locks)",
      desc: "Configured for maximum durability with AOF persistence. Handles distributed locks and rate limits.",
    },
  }

  if (!nodeId || !visible || !tooltipData[nodeId]) return null
  const data = tooltipData[nodeId]

  return (
    <div
      className="pointer-events-none absolute z-50 w-64 rounded-lg border border-border bg-card p-4 shadow-xl shadow-black/40"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translate(-50%, -110%)",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.2s ease",
      }}
    >
      <p className="font-semibold text-sm text-foreground mb-1">{data.title}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {data.desc}
      </p>
      <div
        className="absolute left-1/2 -bottom-1.5 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-border bg-card"
      />
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════ */
/*  Main Component                                             */
/* ═══════════════════════════════════════════════════════════ */
export function MicroservicesArchDiagram() {
  const [pattern, setPattern] = useState<ArchPattern>("shared")
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [animKey, setAnimKey] = useState(0)

  const config = pattern === "shared" ? SHARED_CONFIG : DEDICATED_CONFIG
  const isSingleRedis = pattern === "shared"

  const switchPattern = useCallback(
    (p: ArchPattern) => {
      if (p !== pattern) {
        setPattern(p)
        setAnimKey((k) => k + 1)
        setHoveredNode(null)
      }
    },
    [pattern]
  )

  const handleNodeHover = useCallback(
    (id: string) => {
      setHoveredNode(id)
    },
    []
  )

  const handleNodeLeave = useCallback(() => {
    setHoveredNode(null)
  }, [])

  /* Track mouse position relative to the diagram container for tooltip placement */
  const handleSvgMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    },
    []
  )

  /* ─── Compute flow line positions ─── */
  function getNodeCenter(id: string): { x: number; y: number } {
    const svc = config.services.find((s) => s.id === id)
    if (svc) return { x: svc.x + 160, y: svc.y + 25 }
    const redis = config.redisNodes.find((r) => r.id === id)
    if (redis) {
      const w = isSingleRedis ? 180 : 160
      const h = isSingleRedis ? 110 : 50
      return { x: redis.x, y: redis.y + h / 2 }
    }
    return { x: 0, y: 0 }
  }

  return (
    <div
      id="widget-microservices-arch"
      ref={containerRef}
      className="relative rounded-lg border border-border bg-card overflow-hidden"
    >
      {/* ─── Header ─── */}
      <div className="flex flex-col gap-4 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider uppercase text-gold/60 mb-1">
            Architecture Pattern
          </p>
          <h4 className="text-lg font-semibold text-foreground">
            Microservices Architecture Diagram
          </h4>
        </div>

        {/* Toggle */}
        <div className="flex rounded-lg border border-border bg-secondary p-1">
          <button
            onClick={() => switchPattern("shared")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
              pattern === "shared"
                ? "bg-gold/15 text-gold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Network className="h-3.5 w-3.5" />
            Shared Redis
          </button>
          <button
            onClick={() => switchPattern("dedicated")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
              pattern === "dedicated"
                ? "bg-gold/15 text-gold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Dedicated Redis
          </button>
        </div>
      </div>

      {/* ─── Diagram Area ─── */}
      <div className="relative px-2 py-6 sm:px-4 md:px-6">
        {/* Tooltip */}
        <NodeTooltip
          nodeId={hoveredNode}
          position={tooltipPos}
          visible={hoveredNode !== null}
          containerRef={containerRef}
        />

        <div className="flex justify-center overflow-x-auto">
          <svg
            ref={svgRef}
            key={animKey}
            viewBox="0 0 660 470"
            className="w-full max-w-[660px]"
            style={{ minWidth: "480px" }}
            onMouseMove={handleSvgMouseMove}
          >
            {/* Column labels */}
            <text
              x={160}
              y={28}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11"
              fontWeight="600"
              fontFamily="'Inter', sans-serif"
              letterSpacing="0.05em"
            >
              MICROSERVICES
            </text>
            <text
              x={isSingleRedis ? 550 : 500}
              y={28}
              textAnchor="middle"
              fill="#d4af37"
              fontSize="11"
              fontWeight="600"
              fontFamily="'Inter', sans-serif"
              letterSpacing="0.05em"
              opacity={0.7}
            >
              REDIS INSTANCES
            </text>

            {/* Flow lines */}
            {config.flows.map((flow, i) => {
              const from = getNodeCenter(flow.from)
              const to = getNodeCenter(flow.to)
              const svcColor =
                SERVICE_COLORS[flow.from] || "#d4af37"
              return (
                <FlowLine
                  key={`${flow.from}-${flow.to}-${animKey}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  color={svcColor}
                  delay={i * 150}
                  visible
                  label={flow.label}
                />
              )
            })}

            {/* Service nodes */}
            {config.services.map((svc) => (
              <ServiceNodeEl
                key={svc.id}
                node={svc}
                onHover={handleNodeHover}
                onLeave={handleNodeLeave}
                isHovered={hoveredNode === svc.id}
              />
            ))}

            {/* Redis nodes */}
            {config.redisNodes.map((redis) => (
              <RedisNodeEl
                key={redis.id}
                node={redis}
                onHover={handleNodeHover}
                onLeave={handleNodeLeave}
                isHovered={hoveredNode === redis.id}
                isSingle={isSingleRedis && config.redisNodes.length === 1}
              />
            ))}

            {/* Hint text */}
            <text
              x={330}
              y={460}
              textAnchor="middle"
              fill="#475569"
              fontSize="10"
              fontFamily="'Geist Mono', monospace"
            >
              Hover over nodes for details
            </text>
          </svg>
        </div>
      </div>

      {/* ─── Comparison Table ─── */}
      <div className="border-t border-border px-5 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Quick comparison metrics */}
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">
              Quick Comparison
            </p>
            <div className="rounded-lg border border-border bg-secondary/50 overflow-hidden">
              {/* Header */}
              <div className="grid grid-cols-[1fr_1fr_1fr] gap-3 border-b border-border px-3 py-2">
                <span className="text-xs text-muted-foreground font-medium">
                  Factor
                </span>
                <span className="text-xs text-gold font-medium text-center">
                  Shared
                </span>
                <span className="text-xs text-gold font-medium text-center">
                  Dedicated
                </span>
              </div>
              <ComparisonRow
                icon={<DollarSign className="h-3.5 w-3.5" />}
                label="Cost"
                shared="Lower"
                dedicated="Higher"
              />
              <ComparisonRow
                icon={<Shield className="h-3.5 w-3.5" />}
                label="Isolation"
                shared="Namespace only"
                dedicated="Full"
              />
              <ComparisonRow
                icon={<Zap className="h-3.5 w-3.5" />}
                label="Scaling"
                shared="Uniform"
                dedicated="Independent"
              />
              <ComparisonRow
                icon={<Server className="h-3.5 w-3.5" />}
                label="Ops Complexity"
                shared="Low"
                dedicated="High"
              />
              <ComparisonRow
                icon={<Database className="h-3.5 w-3.5" />}
                label="Data Sharing"
                shared="Easy"
                dedicated="Needs messaging"
              />
            </div>
          </div>

          {/* Pros / Cons for active pattern */}
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">
              {config.title} — Trade-offs
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-success/20 bg-success/5 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-success mb-3 flex items-center gap-1.5">
                  <Check className="h-3 w-3" />
                  Advantages
                </p>
                <ProConList items={config.pros} type="pro" />
              </div>
              <div className="rounded-lg border border-danger/20 bg-danger/5 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-danger mb-3 flex items-center gap-1.5">
                  <X className="h-3 w-3" />
                  Trade-offs
                </p>
                <ProConList items={config.cons} type="con" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Recommendation footer ─── */}
      <div className="flex items-start gap-3 border-t border-border bg-gold-glow px-5 py-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <p className="text-xs text-secondary-foreground leading-relaxed">
          <strong className="text-gold">Recommendation:</strong> Start with a
          shared Redis instance using strict namespace prefixes. Migrate to
          dedicated instances for services that exhibit{" "}
          <span className="text-foreground font-medium">
            noisy neighbor patterns
          </span>{" "}
          or require{" "}
          <span className="text-foreground font-medium">
            independent scaling
          </span>
          . Most teams find a hybrid approach works best at scale.
        </p>
      </div>
    </div>
  )
}
