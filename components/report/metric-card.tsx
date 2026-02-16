import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, AlertTriangle, Info } from "lucide-react"

type Sentiment = "good" | "bad" | "warning" | "neutral"

interface MetricCardProps {
  metric: string
  description: string
  sentiment?: Sentiment
  className?: string
}

const sentimentConfig: Record<Sentiment, { color: string; icon: typeof TrendingUp }> = {
  good: { color: "text-success", icon: TrendingUp },
  bad: { color: "text-danger", icon: TrendingDown },
  warning: { color: "text-warning", icon: AlertTriangle },
  neutral: { color: "text-gold", icon: Info },
}

export function MetricCard({
  metric,
  description,
  sentiment = "neutral",
  className,
}: MetricCardProps) {
  const config = sentimentConfig[sentiment]
  const Icon = config.icon

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-5 transition-colors hover:border-gold/30",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-0.5 shrink-0", config.color)}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className={cn("font-mono text-2xl font-bold tracking-tight", config.color)}>
            {metric}
          </p>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  )
}
