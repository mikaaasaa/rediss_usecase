"use client"

import { useEffect, useRef } from "react"
import { Database, Zap, Shield, Server } from "lucide-react"

const SECTIONS = [
  { id: "fundamentals", label: "Fundamentals", num: "01" },
  { id: "industry", label: "Industry Adoption", num: "02" },
  { id: "thresholds", label: "When Redis Is Essential", num: "03" },
  { id: "use-cases", label: "Implementation Patterns", num: "04" },
  { id: "microservices", label: "Microservices", num: "05" },
  { id: "startups", label: "Startup Strategy", num: "06" },
  { id: "best-practices", label: "Best Practices & Security", num: "07" },
  { id: "alternatives", label: "Alternatives & Deployment", num: "08" },
]

function HexGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationId: number
    let time = 0
    let currentWidth = 0
    let currentHeight = 0

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const displayWidth = canvas.offsetWidth
      const displayHeight = canvas.offsetHeight
      
      if (displayWidth !== currentWidth || displayHeight !== currentHeight) {
        currentWidth = displayWidth
        currentHeight = displayHeight
        canvas.width = displayWidth * dpr
        canvas.height = displayHeight * dpr
        ctx.scale(dpr, dpr)
      }
    }

    const drawHex = (cx: number, cy: number, r: number, alpha: number) => {
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6
        const x = cx + r * Math.cos(angle)
        const y = cy + r * Math.sin(angle)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.strokeStyle = `rgba(212, 175, 55, ${alpha})`
      ctx.lineWidth = 0.5
      ctx.stroke()
    }

    const animate = () => {
      time += 0.003
      const w = currentWidth || canvas.offsetWidth
      const h = currentHeight || canvas.offsetHeight
      ctx.clearRect(0, 0, w, h)

      const size = 40
      const cols = Math.ceil(w / (size * 1.75)) + 2
      const rows = Math.ceil(h / (size * 1.5)) + 2

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * size * 1.75 + (row % 2 ? size * 0.875 : 0)
          const y = row * size * 1.5
          const dist = Math.sqrt(
            Math.pow((x - w / 2) / w, 2) + Math.pow((y - h / 2) / h, 2)
          )
          const wave = Math.sin(time * 2 + dist * 8) * 0.5 + 0.5
          const alpha = Math.max(0, 0.03 + wave * 0.04 - dist * 0.06)
          if (alpha > 0.005) {
            drawHex(x, y, size * 0.45, alpha)
          }
        }
      }

      animationId = requestAnimationFrame(animate)
    }

    resize()
    animate()
    
    const handleResize = () => {
      resize()
    }
    
    window.addEventListener("resize", handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  )
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-midnight">
      {/* Animated hex grid background */}
      <HexGrid />

      {/* Radial gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(212,175,55,0.04) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 50% 100%, rgba(10,22,40,0.8) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 md:px-8 py-24 md:py-32">
        {/* Badge */}
        <div className="mb-8 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-gold/5 px-3 py-1 text-xs font-mono tracking-wider text-gold uppercase">
            <Database className="h-3 w-3" />
            Interactive Report
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08] max-w-4xl text-balance heading-glow">
          Redis: The High-Performance Data Platform
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg md:text-xl leading-relaxed text-secondary-foreground max-w-2xl text-pretty">
          A comprehensive guide exploring Redis fundamentals, industry adoption
          patterns, and implementation strategies that enable companies to
          deliver sub-millisecond performance at scale.
        </p>

        {/* Key stats row */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-3xl">
          {[
            {
              icon: Zap,
              value: "100ns",
              label: "RAM Access",
            },
            {
              icon: Server,
              value: "30,000+",
              label: "Companies",
            },
            {
              icon: Database,
              value: "20+",
              label: "Data Types",
            },
            {
              icon: Shield,
              value: "60-95%",
              label: "Latency Reduction",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-border bg-card/60 backdrop-blur-sm px-4 py-3"
            >
              <stat.icon className="h-4 w-4 text-gold mb-2" />
              <p className="font-mono text-xl md:text-2xl font-bold text-white">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Table of Contents */}
        <nav
          className="mt-16 md:mt-20"
          aria-label="Report sections"
        >
          <p className="font-mono text-xs tracking-widest uppercase text-gold/60 mb-5">
            In this report
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="group flex items-center gap-3 rounded-lg border border-border/60 bg-card/30 backdrop-blur-sm px-4 py-3 transition-all hover:border-gold/30 hover:bg-gold/5 cursor-pointer"
              >
                <span className="font-mono text-xs text-gold/40 group-hover:text-gold transition-colors">
                  {section.num}
                </span>
                <span className="text-sm text-secondary-foreground group-hover:text-foreground transition-colors">
                  {section.label}
                </span>
              </a>
            ))}
          </div>
        </nav>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to top, var(--background), transparent)",
        }}
      />
    </section>
  )
}
