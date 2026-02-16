import { cn } from "@/lib/utils"
import { Layers } from "lucide-react"

interface WidgetPlaceholderProps {
  id: string
  title: string
  description: string
  className?: string
  minHeight?: string
}

/**
 * Placeholder component for heavy interactive widgets that will be
 * implemented later by other contributors.
 */
export function WidgetPlaceholder({
  id,
  title,
  description,
  className,
  minHeight = "320px",
}: WidgetPlaceholderProps) {
  return (
    <div
      id={id}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 px-8 py-12 text-center",
        className
      )}
      style={{ minHeight }}
    >
      <Layers className="h-8 w-8 text-gold/40 mb-4" />
      <p className="font-mono text-xs tracking-wider uppercase text-gold/60 mb-2">
        Interactive Widget
      </p>
      <h4 className="text-lg font-semibold text-foreground mb-2">{title}</h4>
      <p className="text-sm text-muted-foreground max-w-md">{description}</p>
    </div>
  )
}
