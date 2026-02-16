"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import {
  ShoppingCart,
  Shield,
  Gamepad2,
  MessageCircle,
  X,
  Clock,
  Zap,
  Users,
  Activity,
  ArrowRight,
  Quote,
} from "lucide-react"

/* ────────────────────────────────────────────────────────── */
/*  Data                                                      */
/* ────────────────────────────────────────────────────────── */

interface IndustryCompany {
  name: string
  useCase: string
}

interface IndustryCaseStudy {
  headline: string
  problem: string
  solution: string
  quote: string
  quoteAuthor: string
  stats: { label: string; value: string; suffix?: string }[]
}

interface IndustryData {
  id: string
  label: string
  icon: typeof ShoppingCart
  color: string
  colorHex: string
  bgGlow: string
  tagline: string
  metrics: { label: string; value: string }[]
  companies: IndustryCompany[]
  caseStudy: IndustryCaseStudy
  particles: { x: number; y: number; size: number; delay: number }[]
}

const industries: IndustryData[] = [
  {
    id: "ecommerce",
    label: "E-Commerce",
    icon: ShoppingCart,
    color: "text-[#d4af37]",
    colorHex: "#d4af37",
    bgGlow: "rgba(212,175,55,0.08)",
    tagline: "Real-time inventory & flash sale resilience",
    metrics: [
      { label: "Response Reduction", value: "60%" },
      { label: "Peak Traffic Handling", value: "10x" },
      { label: "Cart Abandonment Drop", value: "35%" },
    ],
    companies: [
      { name: "Gap Inc.", useCase: "Real-time inventory management" },
      { name: "Shopify", useCase: "Storefront session caching" },
      { name: "Walmart", useCase: "Flash sale queue management" },
    ],
    caseStudy: {
      headline: "Gap Inc. Conquers Black Friday with Redis",
      problem:
        "Gap Inc. faced catastrophic inventory desync issues during Black Friday peaks, with their traditional database buckling under 10x normal traffic. Customers were purchasing out-of-stock items, leading to order cancellations and brand damage.",
      solution:
        "By implementing Redis as a real-time inventory cache with write-through consistency, Gap achieved sub-millisecond stock lookups. Redis Sorted Sets enabled priority-based queue management for flash sales, ensuring fair access during peak demand.",
      quote:
        "Redis transformed our Black Friday from a crisis management exercise into a competitive advantage. We went from dreading peak traffic to embracing it.",
      quoteAuthor: "Gap Inc. Engineering Team",
      stats: [
        { label: "Response Time Reduction", value: "60", suffix: "%" },
        { label: "Orders Processed/sec", value: "15,000", suffix: "+" },
        { label: "Inventory Sync Latency", value: "<5", suffix: "ms" },
        { label: "Peak Uptime", value: "99.99", suffix: "%" },
      ],
    },
    particles: [
      { x: 15, y: 20, size: 3, delay: 0 },
      { x: 75, y: 35, size: 2, delay: 0.5 },
      { x: 45, y: 70, size: 4, delay: 1 },
      { x: 85, y: 15, size: 2, delay: 1.5 },
      { x: 25, y: 85, size: 3, delay: 2 },
    ],
  },
  {
    id: "fintech",
    label: "Fintech",
    icon: Shield,
    color: "text-[#3b82f6]",
    colorHex: "#3b82f6",
    bgGlow: "rgba(59,130,246,0.08)",
    tagline: "Fraud detection at financial-grade latency",
    metrics: [
      { label: "Operations/sec", value: "40,000" },
      { label: "Fraud Detection Latency", value: "<40ms" },
      { label: "Users Protected", value: "70M" },
    ],
    companies: [
      { name: "BioCatch", useCase: "Behavioral biometrics fraud detection" },
      { name: "Stripe", useCase: "Rate limiting & idempotency" },
      { name: "Square", useCase: "Real-time transaction scoring" },
    ],
    caseStudy: {
      headline: "BioCatch Detects Fraud in Under 40ms with Redis",
      problem:
        "BioCatch needed to analyze behavioral biometrics patterns across 70 million users in real-time. Traditional databases introduced 200ms+ latency into the fraud detection pipeline, leaving a window for fraudulent transactions to complete.",
      solution:
        "Redis became the backbone of BioCatch's real-time scoring engine. User behavioral profiles are stored as Hashes for O(1) field access, while Sorted Sets maintain time-series risk scores. The pipeline processes 40,000 operations per second with sub-40ms end-to-end latency.",
      quote:
        "In fraud detection, every millisecond matters. Redis gave us the speed to catch fraudsters before transactions complete, not after.",
      quoteAuthor: "BioCatch Engineering",
      stats: [
        { label: "Operations/sec", value: "40,000", suffix: "" },
        { label: "Detection Latency", value: "<40", suffix: "ms" },
        { label: "Users Protected", value: "70M", suffix: "" },
        { label: "False Positive Reduction", value: "45", suffix: "%" },
      ],
    },
    particles: [
      { x: 20, y: 30, size: 2, delay: 0.2 },
      { x: 60, y: 15, size: 3, delay: 0.7 },
      { x: 80, y: 60, size: 2, delay: 1.2 },
      { x: 35, y: 80, size: 4, delay: 1.8 },
      { x: 90, y: 40, size: 2, delay: 0.4 },
    ],
  },
  {
    id: "gaming",
    label: "Gaming",
    icon: Gamepad2,
    color: "text-[#10b981]",
    colorHex: "#10b981",
    bgGlow: "rgba(16,185,129,0.08)",
    tagline: "Leaderboards & multiplayer state at scale",
    metrics: [
      { label: "Concurrent Players", value: "Millions" },
      { label: "Ranking Updates", value: "O(log N)" },
      { label: "Session Persistence", value: "99.9%" },
    ],
    companies: [
      { name: "Scopely", useCase: "Real-time leaderboards & player state" },
      { name: "Riot Games", useCase: "Match session management" },
      { name: "Epic Games", useCase: "Player inventory caching" },
    ],
    caseStudy: {
      headline: "Scopely Powers Millions of Players with Redis",
      problem:
        "Scopely's mobile games needed to maintain real-time leaderboards and player session state for millions of concurrent players across global regions. Traditional databases couldn't maintain consistency while delivering the sub-10ms response times gamers expect.",
      solution:
        "Redis Sorted Sets became the backbone of Scopely's leaderboard system, providing O(log N) complexity for score updates and range queries. Player session data lives in Redis Hashes, enabling instant profile lookups. Pub/Sub handles real-time game event broadcasting across server clusters.",
      quote:
        "Redis is the invisible engine behind every competitive feature in our games. Players expect instant feedback, and Redis delivers every time.",
      quoteAuthor: "Scopely Platform Team",
      stats: [
        { label: "Concurrent Players", value: "5M", suffix: "+" },
        { label: "Leaderboard Latency", value: "<2", suffix: "ms" },
        { label: "Session Recovery", value: "99.9", suffix: "%" },
        { label: "Events Broadcast/sec", value: "100K", suffix: "+" },
      ],
    },
    particles: [
      { x: 10, y: 25, size: 3, delay: 0.3 },
      { x: 55, y: 45, size: 2, delay: 0.9 },
      { x: 85, y: 20, size: 4, delay: 0.1 },
      { x: 30, y: 75, size: 2, delay: 1.4 },
      { x: 70, y: 85, size: 3, delay: 2.1 },
    ],
  },
  {
    id: "social",
    label: "Social Media",
    icon: MessageCircle,
    color: "text-[#f59e0b]",
    colorHex: "#f59e0b",
    bgGlow: "rgba(245,158,11,0.08)",
    tagline: "Timeline caching & real-time notifications",
    metrics: [
      { label: "Timeline Cache Hits", value: "99%+" },
      { label: "Notification Latency", value: "<1ms" },
      { label: "Daily Active Users", value: "500M+" },
    ],
    companies: [
      { name: "Twitter/X", useCase: "Timeline caching & rate limiting" },
      { name: "Reddit", useCase: "Comment ranking & voting" },
      { name: "Pinterest", useCase: "Feed personalization caching" },
    ],
    caseStudy: {
      headline: "Twitter Scales Timelines with Redis",
      problem:
        "Twitter needed to deliver personalized timelines to hundreds of millions of users with sub-second latency. Computing timelines on every request from the relational database was computationally prohibitive and couldn't scale during breaking news events.",
      solution:
        "Redis Lists store pre-computed timelines for each user, with new tweets fanned out via Pub/Sub to follower caches. Rate limiting uses Redis counters with TTL to prevent API abuse. The system handles billions of timeline reads per day with consistent sub-millisecond cache hit latency.",
      quote:
        "Redis is the reason Twitter can show you what's happening in real-time. Without it, the timeline as you know it simply wouldn't exist at our scale.",
      quoteAuthor: "Twitter Infrastructure Team",
      stats: [
        { label: "Cache Hit Rate", value: "99", suffix: "%" },
        { label: "Timeline Reads/day", value: "B+", suffix: "" },
        { label: "Notification Delivery", value: "<1", suffix: "ms" },
        { label: "API Rate Limit Checks/sec", value: "1M", suffix: "+" },
      ],
    },
    particles: [
      { x: 25, y: 15, size: 2, delay: 0.6 },
      { x: 65, y: 30, size: 3, delay: 0.1 },
      { x: 40, y: 60, size: 2, delay: 1.1 },
      { x: 80, y: 75, size: 4, delay: 1.6 },
      { x: 15, y: 50, size: 2, delay: 2.2 },
    ],
  },
]

/* ────────────────────────────────────────────────────────── */
/*  Animated counter hook                                     */
/* ────────────────────────────────────────────────────────── */

function useAnimatedCounter(
  target: string,
  isActive: boolean,
  duration = 1200
) {
  const [display, setDisplay] = useState("0")

  useEffect(() => {
    if (!isActive) {
      setDisplay("0")
      return
    }

    // Extract numeric portion
    const numMatch = target.match(/[\d,.]+/)
    if (!numMatch) {
      setDisplay(target)
      return
    }

    const numStr = numMatch[0].replace(/,/g, "")
    const numVal = parseFloat(numStr)
    const prefix = target.slice(0, target.indexOf(numMatch[0]))
    const suffix = target.slice(target.indexOf(numMatch[0]) + numMatch[0].length)
    const hasComma = numMatch[0].includes(",")
    const isInteger = !numMatch[0].includes(".")

    const start = performance.now()

    function step(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const current = numVal * eased

      let formatted: string
      if (isInteger) {
        formatted = hasComma
          ? Math.round(current).toLocaleString()
          : Math.round(current).toString()
      } else {
        const decPlaces = numStr.split(".")[1]?.length || 1
        formatted = current.toFixed(decPlaces)
      }

      setDisplay(prefix + formatted + suffix)

      if (progress < 1) {
        requestAnimationFrame(step)
      }
    }

    requestAnimationFrame(step)
  }, [target, isActive, duration])

  return display
}

/* ────────────────────────────────────────────────────────── */
/*  Floating particles animation                              */
/* ────────────────────────────────────────────────────────── */

function FloatingParticles({
  particles,
  colorHex,
  isHovered,
}: {
  particles: IndustryData["particles"]
  colorHex: string
  isHovered: boolean
}) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full transition-opacity duration-500"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: colorHex,
            opacity: isHovered ? 0.4 : 0.1,
            animation: `float-particle ${3 + p.delay}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/*  Animated stat in modal                                    */
/* ────────────────────────────────────────────────────────── */

function AnimatedStat({
  label,
  value,
  suffix,
  isActive,
  delay,
  colorHex,
}: {
  label: string
  value: string
  suffix?: string
  isActive: boolean
  delay: number
  colorHex: string
}) {
  const animatedValue = useAnimatedCounter(value, isActive, 1200 + delay * 200)

  return (
    <div
      className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card/80 px-4 py-4 text-center transition-all duration-500"
      style={{
        opacity: isActive ? 1 : 0,
        transform: isActive ? "translateY(0)" : "translateY(12px)",
        transitionDelay: `${delay * 100}ms`,
      }}
    >
      <span
        className="font-mono text-2xl font-bold tracking-tight"
        style={{ color: colorHex }}
      >
        {animatedValue}
        {suffix}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/*  Industry Card                                             */
/* ────────────────────────────────────────────────────────── */

function IndustryCard({
  data,
  onSelect,
}: {
  data: IndustryData
  onSelect: (data: IndustryData) => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const Icon = data.icon

  return (
    <button
      type="button"
      className="group relative w-full cursor-pointer overflow-hidden rounded-lg border border-border bg-card text-left transition-all duration-500 hover:border-border/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
      style={{
        boxShadow: isHovered
          ? `0 0 40px ${data.bgGlow}, 0 8px 32px rgba(0,0,0,0.4)`
          : "0 2px 8px rgba(0,0,0,0.2)",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(data)}
      aria-label={`View ${data.label} case study`}
    >
      <FloatingParticles
        particles={data.particles}
        colorHex={data.colorHex}
        isHovered={isHovered}
      />

      {/* Top glow line */}
      <div
        className="absolute top-0 left-0 right-0 h-px transition-opacity duration-500"
        style={{
          background: `linear-gradient(to right, transparent, ${data.colorHex}, transparent)`,
          opacity: isHovered ? 0.6 : 0.15,
        }}
      />

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-500"
            style={{
              backgroundColor: isHovered ? data.bgGlow : "rgba(255,255,255,0.03)",
              border: `1px solid ${isHovered ? data.colorHex + "40" : "rgba(255,255,255,0.06)"}`,
            }}
          >
            <Icon
              className={cn("h-5 w-5 transition-colors duration-500", data.color)}
              style={{ opacity: isHovered ? 1 : 0.7 }}
            />
          </div>
          <div>
            <h4 className="font-semibold text-foreground text-base">{data.label}</h4>
            <p className="text-xs text-muted-foreground">{data.tagline}</p>
          </div>
        </div>

        {/* Metrics - always visible */}
        <div className="flex flex-col gap-2 mb-4">
          {data.metrics.map((m, i) => (
            <div
              key={m.label}
              className="flex items-center justify-between text-sm transition-all duration-500"
              style={{
                opacity: isHovered ? 1 : 0.6,
                transform: isHovered ? "translateX(0)" : "translateX(-4px)",
                transitionDelay: `${i * 60}ms`,
              }}
            >
              <span className="text-muted-foreground">{m.label}</span>
              <span
                className="font-mono font-semibold"
                style={{ color: data.colorHex }}
              >
                {m.value}
              </span>
            </div>
          ))}
        </div>

        {/* Companies */}
        <div
          className="border-t border-border pt-3 transition-all duration-500"
          style={{
            opacity: isHovered ? 1 : 0.5,
          }}
        >
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
            Key Players
          </p>
          <div className="flex flex-wrap gap-1.5">
            {data.companies.map((c) => (
              <span
                key={c.name}
                className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium transition-colors duration-300"
                style={{
                  backgroundColor: isHovered
                    ? data.colorHex + "15"
                    : "rgba(255,255,255,0.04)",
                  color: isHovered ? data.colorHex : "var(--muted-foreground)",
                  border: `1px solid ${isHovered ? data.colorHex + "30" : "transparent"}`,
                }}
              >
                {c.name}
              </span>
            ))}
          </div>
        </div>

        {/* CTA hint */}
        <div
          className="mt-4 flex items-center gap-1.5 text-xs font-medium transition-all duration-500"
          style={{
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? "translateY(0)" : "translateY(6px)",
            color: data.colorHex,
          }}
        >
          <span>View case study</span>
          <ArrowRight className="h-3 w-3" />
        </div>
      </div>
    </button>
  )
}

/* ────────────────────────────────────────────────────────── */
/*  Case Study Modal                                          */
/* ────────────────────────────────────────────────────────── */

function CaseStudyModal({
  data,
  onClose,
}: {
  data: IndustryData | null
  onClose: () => void
}) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [statsActive, setStatsActive] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (data) {
      // lock body scroll
      document.body.style.overflow = "hidden"
      requestAnimationFrame(() => {
        setIsAnimating(true)
        setTimeout(() => setStatsActive(true), 400)
      })
    } else {
      document.body.style.overflow = ""
      setIsAnimating(false)
      setStatsActive(false)
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [data])

  const handleClose = useCallback(() => {
    setIsAnimating(false)
    setStatsActive(false)
    setTimeout(onClose, 350)
  }, [onClose])

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose()
    }
    if (data) {
      window.addEventListener("keydown", handleEscape)
    }
    return () => window.removeEventListener("keydown", handleEscape)
  }, [data, handleClose])

  if (!data) return null

  const Icon = data.icon

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      style={{
        backgroundColor: isAnimating
          ? "rgba(3, 7, 18, 0.85)"
          : "rgba(3, 7, 18, 0)",
        backdropFilter: isAnimating ? "blur(8px)" : "blur(0px)",
        transition: "background-color 0.35s ease, backdrop-filter 0.35s ease",
      }}
      onClick={(e) => {
        if (e.target === overlayRef.current) handleClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${data.label} case study`}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-border bg-card"
        style={{
          opacity: isAnimating ? 1 : 0,
          transform: isAnimating
            ? "scale(1) translateY(0)"
            : "scale(0.95) translateY(16px)",
          transition: "opacity 0.35s ease, transform 0.35s ease",
          boxShadow: `0 0 60px ${data.bgGlow}, 0 24px 48px rgba(0,0,0,0.5)`,
        }}
      >
        {/* Top accent */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background: `linear-gradient(to right, transparent, ${data.colorHex}, transparent)`,
          }}
        />

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground transition-colors hover:text-foreground hover:border-foreground/20 cursor-pointer"
          aria-label="Close case study"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-lg"
              style={{
                backgroundColor: data.bgGlow,
                border: `1px solid ${data.colorHex}40`,
              }}
            >
              <Icon className={cn("h-6 w-6", data.color)} />
            </div>
            <div>
              <p
                className="text-xs font-mono uppercase tracking-wider"
                style={{ color: data.colorHex }}
              >
                {data.label} Case Study
              </p>
              <h3 className="text-xl md:text-2xl font-bold text-foreground text-balance">
                {data.caseStudy.headline}
              </h3>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {data.caseStudy.stats.map((stat, i) => (
              <AnimatedStat
                key={stat.label}
                label={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                isActive={statsActive}
                delay={i}
                colorHex={data.colorHex}
              />
            ))}
          </div>

          {/* Problem & Solution */}
          <div className="flex flex-col gap-5 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-danger/10">
                  <Activity className="h-3 w-3 text-danger" />
                </div>
                <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  The Problem
                </h4>
              </div>
              <p className="text-sm text-secondary-foreground leading-relaxed">
                {data.caseStudy.problem}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success/10">
                  <Zap className="h-3 w-3 text-success" />
                </div>
                <h4 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  The Redis Solution
                </h4>
              </div>
              <p className="text-sm text-secondary-foreground leading-relaxed">
                {data.caseStudy.solution}
              </p>
            </div>
          </div>

          {/* Quote */}
          <div
            className="relative rounded-lg px-6 py-5"
            style={{
              backgroundColor: data.bgGlow,
              borderLeft: `3px solid ${data.colorHex}`,
            }}
          >
            <Quote
              className="absolute top-3 right-4 h-8 w-8"
              style={{ color: data.colorHex, opacity: 0.15 }}
            />
            <p className="text-sm md:text-base italic text-foreground/90 leading-relaxed mb-2">
              {'"'}
              {data.caseStudy.quote}
              {'"'}
            </p>
            <p
              className="text-xs font-medium"
              style={{ color: data.colorHex }}
            >
              -- {data.caseStudy.quoteAuthor}
            </p>
          </div>

          {/* Company list */}
          <div className="mt-6 pt-5 border-t border-border">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
              Other {data.label} Adopters
            </p>
            <div className="flex flex-col gap-2">
              {data.companies.map((c) => (
                <div
                  key={c.name}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-4 py-2.5"
                >
                  <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-foreground">
                      {c.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {" -- "}{c.useCase}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/*  Summary Bar                                               */
/* ────────────────────────────────────────────────────────── */

function SummaryBar() {
  const stats = [
    { icon: Clock, label: "Avg. Latency Reduction", value: "60-95%" },
    { icon: Zap, label: "Throughput Increase", value: "10x-100x" },
    { icon: Users, label: "Companies Using Redis", value: "30,000+" },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
      {stats.map((s) => {
        const Icon = s.icon
        return (
          <div
            key={s.label}
            className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-4 py-3"
          >
            <Icon className="h-4 w-4 text-gold shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="font-mono text-sm font-semibold text-gold">
                {s.value}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/*  Main Component                                            */
/* ────────────────────────────────────────────────────────── */

export function IndustryAdoptionGrid({ className }: { className?: string }) {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryData | null>(
    null
  )

  return (
    <div className={cn("w-full", className)}>
      {/* Summary bar */}
      <SummaryBar />

      {/* Grid of cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {industries.map((industry) => (
          <IndustryCard
            key={industry.id}
            data={industry}
            onSelect={setSelectedIndustry}
          />
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Click any card to explore the full case study
      </p>

      {/* Modal */}
      <CaseStudyModal
        data={selectedIndustry}
        onClose={() => setSelectedIndustry(null)}
      />

      {/* Keyframe animation for particles */}
      <style jsx global>{`
        @keyframes float-particle {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-6px) translateX(3px); }
          50% { transform: translateY(-2px) translateX(-2px); }
          75% { transform: translateY(-8px) translateX(1px); }
        }
      `}</style>
    </div>
  )
}
