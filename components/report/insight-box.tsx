import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Lightbulb, AlertTriangle } from "lucide-react"

interface InsightBoxProps {
  children: ReactNode
  variant?: "insight" | "critical"
  className?: string
}

export function InsightBox({
  children,
  variant = "insight",
  className,
}: InsightBoxProps) {
  const isCritical = variant === "critical"

  return (
    <div
      className={cn(
        "relative my-8 rounded-lg border px-6 py-5 gold-accent-line",
        isCritical
          ? "border-danger/30 bg-danger/5"
          : "border-gold/20 bg-gold-glow",
        className
      )}
      style={{ paddingLeft: "1.75rem" }}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-0.5 shrink-0", isCritical ? "text-danger" : "text-gold")}>
          {isCritical ? (
            <AlertTriangle className="h-5 w-5" />
          ) : (
            <Lightbulb className="h-5 w-5" />
          )}
        </div>
        <div className="text-sm md:text-base leading-relaxed text-secondary-foreground">
          {children}
        </div>
      </div>
    </div>
  )
}
