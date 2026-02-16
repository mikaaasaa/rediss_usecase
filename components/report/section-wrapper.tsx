import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface SectionWrapperProps {
  id: string
  children: ReactNode
  className?: string
  /** Whether to use a darker bg variant for visual alternation */
  alternate?: boolean
}

export function SectionWrapper({
  id,
  children,
  className,
  alternate = false,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative py-20 md:py-28 lg:py-32",
        alternate ? "bg-midnight-light" : "bg-background",
        className
      )}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  )
}
