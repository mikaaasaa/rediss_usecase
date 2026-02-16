import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ProseBlockProps {
  children: ReactNode
  className?: string
}

export function ProseBlock({ children, className }: ProseBlockProps) {
  return (
    <div
      className={cn(
        "text-base md:text-lg leading-relaxed text-secondary-foreground",
        "[&>p]:mb-5 [&>p:last-child]:mb-0",
        "[&>h3]:text-xl [&>h3]:md:text-2xl [&>h3]:font-semibold [&>h3]:text-foreground [&>h3]:mt-10 [&>h3]:mb-4",
        "[&_strong]:text-foreground [&_strong]:font-semibold",
        className
      )}
    >
      {children}
    </div>
  )
}
