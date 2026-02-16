import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { ScrollReveal } from "./scroll-reveal"

interface SectionHeaderProps {
  label?: string
  title: string
  description?: string | ReactNode
  className?: string
  align?: "left" | "center"
}

export function SectionHeader({
  label,
  title,
  description,
  className,
  align = "left",
}: SectionHeaderProps) {
  return (
    <ScrollReveal className={cn("mb-12 md:mb-16", className)}>
      <div
        className={cn(
          align === "center" && "text-center mx-auto max-w-3xl"
        )}
      >
        {label && (
          <span className="inline-block font-mono text-xs font-medium tracking-widest uppercase text-gold mb-4">
            {label}
          </span>
        )}
        <h2
          className={cn(
            "text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground heading-glow text-balance",
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-4 text-base md:text-lg leading-relaxed text-muted-foreground max-w-2xl text-pretty">
            {description}
          </p>
        )}
      </div>
    </ScrollReveal>
  )
}
